import type { DesignProject } from '@/shared/contracts';
import { RoomoraError, reportError, safeJsonParse } from '@/lib/errors';
import { uid } from '@/lib/utils';
import { createDefaultProject } from '../defaults';
import { normalizeProject } from '../validation';
import {
  clearPendingProjectSave,
  getProjectStorageAdapter,
  reportStorageStatus,
  saveStoredProject,
  unwrapStored,
} from './projectStorage';

// ---------------------------------------------------------------------------
// Project library persistence (S6, Task 024) — schema v2 multi-project store.
// ---------------------------------------------------------------------------
// On-disk format (NEW key `roomora-projects-v2`; the canonical v1 key
// `roomora-project-v1` is NEVER written by this module — after migration it
// stays untouched as the rollback snapshot, see `migrateFromV1`):
//   { "version": 2, "savedAt": <epoch>, "activeProjectId": <id>,
//     "projects": [ <DesignProject>, ... ] }
// Payloads are canonical DesignProject shapes — unchanged contracts; every
// read goes through the central `normalizeProject` gate exactly like v1.
//
// Safety policy (PM-approved D1–D6 + post-review hardening, Task 024 fix):
//  - Migration v1→v2 is non-destructive and verified (re-read + normalise +
//    id/name check); the v1 key is left byte-identical. If verification
//    FAILS, v2 writes are blocked (`migrationUnverified`): autosave falls
//    back to the safe v1 envelope writer until a later boot migrates cleanly.
//  - Before every v2 overwrite, the previous payload is copied to
//    `roomora-projects-v2.backup` (last-good slot) — but only after FULL
//    validation (structure + version 2 + ≥1 normalisable project; a bare
//    JSON parse is not enough). If that backup cannot be written and
//    re-read intact, the overwrite is ABORTED and the primary bytes stay.
//    An invalid previous payload never replaces the backup slot either
//    (recovery overwrites proceed while the healthy backup is preserved).
//  - A READ error is never treated as "key absent": if LIBRARY_KEY cannot be
//    read, `writeLibrary` aborts (no blind overwrite without backup) and
//    loading falls back in memory only (never a migration write over
//    unreadable data). See `readKey`.
//  - Corrupt v2 payloads are QUARANTINED to `roomora-projects-v2.corrupt-<ts>`
//    (never silently overwritten) and loading falls back:
//    v2 → v2 backup → v1 migration source → default project.
//  - A future schema version (>2) is refused READ-ONLY: fallback state is
//    used in memory, saves are rejected, and the stored bytes are untouched.
//  - (Task 033) Write-then-commit: every operation builds the next library
//    state and only replaces the in-memory cache after `writeLibrary`
//    succeeds — a failed write changes nothing (no phantom entries), and
//    the real result is returned to the caller. Cross-tab MVP guard: the
//    last read/written primary bytes are fingerprinted; if another tab
//    changed them (detected at write time or via the `storage` event)
//    saves are refused with a visible StorageStatus error until reload —
//    never a silent whole-library overwrite. No auto-merge in the MVP.
//  - The library is never empty: deleting the last project is refused, and
//    deleting the active project activates the most recently updated rest.
// Status reporting shares the single StorageStatus surface from
// projectStorage (ProjectsModal / header read it via useSyncExternalStore).
// ---------------------------------------------------------------------------

export const LIBRARY_KEY = 'roomora-projects-v2';
export const LIBRARY_BACKUP_KEY = 'roomora-projects-v2.backup';
export const LIBRARY_QUARANTINE_PREFIX = 'roomora-projects-v2.corrupt-';
export const LIBRARY_SCHEMA_VERSION = 2;

// --- storage adapter (keyed; test/SSR seam mirrors projectStorage) ----------

export interface LibraryStorageAdapter {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
  keys(): string[];
  readonly persistent: boolean;
}

function createMemoryLibraryAdapter(): LibraryStorageAdapter {
  const map = new Map<string, string>();
  return {
    persistent: false,
    get: (k) => map.get(k) ?? null,
    set: (k, v) => {
      map.set(k, v);
    },
    remove: (k) => {
      map.delete(k);
    },
    keys: () => [...map.keys()],
  };
}

function createDefaultLibraryAdapter(): LibraryStorageAdapter {
  try {
    if (typeof localStorage === 'undefined') return createMemoryLibraryAdapter();
    const probe = '__roomora_library_probe__';
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
    return {
      persistent: true,
      get: (k) => localStorage.getItem(k),
      set: (k, v) => localStorage.setItem(k, v),
      remove: (k) => localStorage.removeItem(k),
      keys: () => Object.keys(localStorage),
    };
  } catch {
    return createMemoryLibraryAdapter();
  }
}

let libraryAdapter: LibraryStorageAdapter = createDefaultLibraryAdapter();

/** Test/SSR seam: swap the library backend. Resets the in-memory cache. */
export function setLibraryStorageAdapter(next: LibraryStorageAdapter): void {
  libraryAdapter = next;
  resetLibraryCache();
}

export function getLibraryStorageAdapter(): LibraryStorageAdapter {
  return libraryAdapter;
}

// --- in-memory library state -------------------------------------------------

export interface ProjectLibraryState {
  projects: DesignProject[];
  activeProjectId: string;
}

interface StoredLibraryV2 {
  version: number;
  savedAt: number;
  activeProjectId: string;
  projects: unknown[];
}

let cache: ProjectLibraryState | null = null;
/** True when stored data is from a newer schema: saves are refused. */
let readOnlyFutureVersion = false;
/**
 * True when a v1→v2 migration ran but its verification failed. While set,
 * v2 writes are blocked and the active project saves through the safe v1
 * envelope writer instead (see `saveActiveProject`). Reset on next boot.
 */
let migrationUnverified = false;

const MIGRATION_UNVERIFIED_ERROR =
  'مهاجرت داده‌های قبلی تأیید نشد؛ ذخیره روی مسیر امن قبلی (v1) انجام می‌شود.';
/**
 * Set when a corrupt payload was quarantined during the current load. The
 * recovery notice is (re-)asserted by `finishLoad` AFTER any fallback writes
 * (which otherwise clear `lastError` on success) so the user actually sees
 * that a recovery happened.
 */
let pendingCorruptionNotice = false;

// --- cross-tab change detection (Task 033, MVP) --------------------------------
// The exact primary payload bytes this tab last read or successfully wrote.
// `writeLibrary` re-reads the primary before overwriting; if the bytes differ,
// another tab changed the library underneath us and the write is refused
// (no silent whole-library overwrite of the newer data). A `storage` event
// raises the same conflict immediately so the header/modal can warn even
// before the next save attempt. Recovery is a reload (fresh boot re-reads
// storage) — deliberately no auto-merge in the MVP.
let lastKnownLibraryRaw: string | null = null;
let externalConflict = false;
let storageHandler: ((e: StorageEvent) => void) | null = null;

const EXTERNAL_CONFLICT_ERROR =
  'پروژه‌ها در تب دیگری تغییر کرده‌اند؛ برای جلوگیری از بازنویسی اطلاعات جدید، ذخیره متوقف شد. صفحه را تازه‌سازی کنید.';

/** True after another tab changed the library: saves stay refused until reload. */
export function hasExternalLibraryConflict(): boolean {
  return externalConflict;
}

function markExternalConflict(): void {
  if (externalConflict) return;
  externalConflict = true;
  reportError(
    new RoomoraError('storage-external-change', 'تغییر خارجی در داده کتابخانه پروژه‌ها تشخیص داده شد.'),
    'library-external-change',
  );
  reportStorageStatus({ lastError: EXTERNAL_CONFLICT_ERROR });
}

function attachStorageListener(): void {
  if (storageHandler || typeof window === 'undefined') return;
  storageHandler = (e: StorageEvent) => {
    if (e.key === LIBRARY_KEY) markExternalConflict();
  };
  window.addEventListener('storage', storageHandler);
}

/** Test seam: forget cached state (simulates an app restart). */
export function resetLibraryCache(): void {
  cache = null;
  readOnlyFutureVersion = false;
  migrationUnverified = false;
  pendingCorruptionNotice = false;
  lastKnownLibraryRaw = null;
  externalConflict = false;
  if (storageHandler && typeof window !== 'undefined') {
    window.removeEventListener('storage', storageHandler);
  }
  storageHandler = null;
}

// --- (de)serialisation ---------------------------------------------------------

export function serializeLibrary(state: ProjectLibraryState): string {
  const envelope: StoredLibraryV2 = {
    version: LIBRARY_SCHEMA_VERSION,
    savedAt: Date.now(),
    activeProjectId: state.activeProjectId,
    projects: state.projects,
  };
  return JSON.stringify(envelope);
}

/**
 * Parse a raw v2 payload. Throws RoomoraError('storage-version') for a
 * future schema, RoomoraError('storage-shape') for anything malformed.
 */
export function unwrapLibrary(rawText: string): {
  entries: unknown[];
  activeProjectId: unknown;
  savedAt: number | null;
} {
  const parsed = safeJsonParse<unknown>(rawText);
  if (!parsed.ok) throw parsed.error;
  const value = parsed.value;
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new RoomoraError('storage-shape', 'داده کتابخانه پروژه‌ها ساختار معتبر ندارد.');
  }
  const env = value as Partial<StoredLibraryV2>;
  if (typeof env.version === 'number' && env.version > LIBRARY_SCHEMA_VERSION) {
    throw new RoomoraError(
      'storage-version',
      `نسخه داده ذخیره‌شده (${env.version}) از نسخه برنامه (${LIBRARY_SCHEMA_VERSION}) جدیدتر است.`,
    );
  }
  if (env.version !== LIBRARY_SCHEMA_VERSION || !Array.isArray(env.projects)) {
    throw new RoomoraError('storage-shape', 'داده کتابخانه پروژه‌ها ساختار معتبر ندارد.');
  }
  return {
    entries: env.projects,
    activeProjectId: env.activeProjectId,
    savedAt: typeof env.savedAt === 'number' ? env.savedAt : null,
  };
}

function normalizeEntries(entries: unknown[]): DesignProject[] {
  const defaults = createDefaultProject();
  const valid: DesignProject[] = [];
  for (const entry of entries) {
    const result = normalizeProject(entry, defaults);
    if (result.ok) valid.push(result.project);
  }
  return valid;
}

function entriesToState(entries: unknown[], activeProjectId: unknown): ProjectLibraryState | null {
  const projects = normalizeEntries(entries);
  if (projects.length === 0) return null;
  const wanted = typeof activeProjectId === 'string' ? activeProjectId : null;
  const active = projects.find((p) => p.id === wanted) ?? projects[0];
  return { projects, activeProjectId: active.id };
}

// --- low-level read/write helpers ----------------------------------------------

type KeyRead = { ok: true; value: string | null } | { ok: false };

/**
 * Read a key, distinguishing "absent" (ok + null) from "read failed"
 * (ok:false). Callers MUST NOT treat a read failure as absence: blindly
 * overwriting a primary whose current bytes could not be read would skip
 * the backup step and destroy the last good state. Failures are reported
 * through StorageStatus here.
 */
function readKey(key: string): KeyRead {
  try {
    return { ok: true, value: libraryAdapter.get(key) };
  } catch (cause) {
    reportError(cause, 'library-read');
    reportStorageStatus({ lastError: 'خواندن داده پروژه‌ها ممکن نشد.' });
    return { ok: false };
  }
}

/**
 * Is this raw payload a trustworthy last-good state worth snapshotting into
 * the backup slot? Full validation — envelope shape, schema version 2, and
 * at least one project that survives the central `normalizeProject` gate.
 * (A bare JSON.parse is NOT sufficient.)
 */
function isTrustworthyLibraryPayload(rawText: string): boolean {
  try {
    const { entries } = unwrapLibrary(rawText);
    return normalizeEntries(entries).length > 0;
  } catch {
    return false;
  }
}

/**
 * Write the library envelope. Before overwriting a VALID previous payload,
 * that payload must land intact in the backup slot (written + re-read
 * byte-identical); if the backup cannot be made trustworthy, the overwrite
 * is aborted and the primary bytes are left untouched. An INVALID previous
 * payload (e.g. the corrupt bytes quarantined at load) never replaces the
 * backup slot — recovery writes proceed and the healthy backup survives.
 * Returns success.
 */
function writeLibrary(state: ProjectLibraryState): boolean {
  if (readOnlyFutureVersion) {
    reportStorageStatus({
      lastError: 'داده ذخیره‌شده از نسخه جدیدتری است؛ برای جلوگیری از خرابی، ذخیره انجام نشد.',
    });
    return false;
  }
  if (migrationUnverified) {
    reportStorageStatus({ lastError: MIGRATION_UNVERIFIED_ERROR });
    return false;
  }
  if (externalConflict) {
    reportStorageStatus({ lastError: EXTERNAL_CONFLICT_ERROR });
    return false;
  }
  try {
    const previousRead = readKey(LIBRARY_KEY);
    if (!previousRead.ok) {
      // Primary bytes are unreadable: never overwrite blind (the backup
      // step depends on knowing what is currently stored). Abort the save;
      // the status error was already reported by readKey.
      return false;
    }
    const previous = previousRead.value;
    // Cross-tab guard (Task 033): if the stored bytes are no longer the ones
    // this tab last read/wrote, another tab changed the library — refuse to
    // overwrite the newer data with our stale whole-library snapshot.
    if (lastKnownLibraryRaw !== null && previous !== lastKnownLibraryRaw) {
      markExternalConflict();
      return false;
    }
    if (previous !== null && isTrustworthyLibraryPayload(previous)) {
      try {
        libraryAdapter.set(LIBRARY_BACKUP_KEY, previous);
      } catch (cause) {
        reportError(cause, 'library-backup-write');
        reportStorageStatus({
          lastError: 'ساخت نسخه پشتیبان ممکن نشد؛ برای حفظ داده فعلی، ذخیره انجام نشد.',
        });
        return false;
      }
      const backupCheck = readKey(LIBRARY_BACKUP_KEY);
      if (!backupCheck.ok || backupCheck.value !== previous) {
        reportError(
          new RoomoraError('storage-backup-verify', 'نسخه پشتیبان پس از نوشتن سالم نیست.'),
          'library-backup-write',
        );
        reportStorageStatus({
          lastError: 'ساخت نسخه پشتیبان ممکن نشد؛ برای حفظ داده فعلی، ذخیره انجام نشد.',
        });
        return false;
      }
    }
    const payload = serializeLibrary(state);
    libraryAdapter.set(LIBRARY_KEY, payload);
    lastKnownLibraryRaw = payload;
    reportStorageStatus({
      lastSavedAt: Date.now(),
      lastError: null,
      persistent: libraryAdapter.persistent,
    });
    return true;
  } catch (cause) {
    reportError(cause, 'library-write');
    reportStorageStatus({ lastError: 'ذخیره تغییرات در حافظه مرورگر ممکن نشد.' });
    return false;
  }
}

function quarantineLibrary(rawText: string): void {
  try {
    libraryAdapter.set(`${LIBRARY_QUARANTINE_PREFIX}${Date.now()}`, rawText);
  } catch (cause) {
    reportError(cause, 'library-quarantine');
  }
  reportError(
    new RoomoraError('storage-corrupt', 'داده کتابخانه پروژه‌ها خراب بود و قرنطینه شد.'),
    'library-load',
  );
  reportStorageStatus({
    lastError: 'داده ذخیره‌شده پروژه‌ها خراب بود؛ نسخه سالم قبلی بازیابی شد.',
  });
  pendingCorruptionNotice = true;
}

/** Cache the loaded state and surface any pending corruption-recovery notice. */
function finishLoad(state: ProjectLibraryState): ProjectLibraryState {
  cache = state;
  if (pendingCorruptionNotice) {
    pendingCorruptionNotice = false;
    reportStorageStatus({
      lastError: 'داده ذخیره‌شده پروژه‌ها خراب بود؛ نسخه سالم قبلی بازیابی شد.',
    });
  }
  return state;
}

// --- v1 → v2 migration -----------------------------------------------------------

function readV1Project(): DesignProject | null {
  let raw: string | null;
  try {
    raw = getProjectStorageAdapter().read();
  } catch (cause) {
    reportError(cause, 'library-migrate-read');
    return null;
  }
  if (!raw) return null;
  try {
    const { candidate } = unwrapStored(raw);
    const result = normalizeProject(candidate, createDefaultProject());
    if (!result.ok) {
      reportError(new RoomoraError('storage-invalid', result.errors.join(' ')), 'library-migrate');
      reportStorageStatus({ lastError: 'داده ذخیره‌شده قبلی خوانا نبود و پروژه پیش‌فرض بارگذاری شد.' });
      return null;
    }
    return result.project;
  } catch (cause) {
    reportError(cause, 'library-migrate');
    reportStorageStatus({ lastError: 'داده ذخیره‌شده قبلی خوانا نبود و پروژه پیش‌فرض بارگذاری شد.' });
    return null;
  }
}

/**
 * Migrate the v1 single project into a fresh v2 library: write, then verify
 * by re-reading + normalising + id/name comparison. The v1 key is left
 * byte-identical. On verification failure the migrated project is still
 * returned for this session, but `migrationUnverified` blocks further v2
 * writes — the active project saves through the v1 writer instead.
 */
function migrateFromV1(): ProjectLibraryState | null {
  const project = readV1Project();
  if (!project) return null;
  const state: ProjectLibraryState = { projects: [project], activeProjectId: project.id };
  const written = writeLibrary(state);
  let verified = false;
  if (written) {
    const check = readKey(LIBRARY_KEY);
    const raw = check.ok ? check.value : null;
    if (raw !== null) {
      try {
        const { entries } = unwrapLibrary(raw);
        const restored = normalizeEntries(entries);
        verified = restored.some((p) => p.id === project.id && p.name === project.name);
      } catch {
        verified = false;
      }
    }
  }
  if (!verified) {
    // Block all further v2 writes this session: `saveActiveProject` falls
    // back to the safe v1 writer until a later boot migrates cleanly.
    migrationUnverified = true;
    reportError(
      new RoomoraError('storage-migrate-verify', 'راستی‌آزمایی مهاجرت داده انجام نشد.'),
      'library-migrate',
    );
    reportStorageStatus({ lastError: MIGRATION_UNVERIFIED_ERROR });
  }
  return state;
}

// --- loading (fallback chain) ----------------------------------------------------

function tryParseState(raw: string): ProjectLibraryState | null {
  const { entries, activeProjectId, savedAt } = unwrapLibrary(raw);
  const state = entriesToState(entries, activeProjectId);
  if (state && savedAt) reportStorageStatus({ lastSavedAt: savedAt });
  return state;
}

function loadFromBackup(): ProjectLibraryState | null {
  const read = readKey(LIBRARY_BACKUP_KEY);
  if (!read.ok || read.value === null) return null;
  const raw = read.value;
  try {
    return tryParseState(raw);
  } catch (cause) {
    reportError(cause, 'library-backup-load');
    return null;
  }
}

/**
 * Load the library (cached after first load). Fallback chain:
 * v2 → v2 backup → v1 migration → default project. Never throws. A future
 * schema version flips the module to read-only (see header policy).
 */
export function loadLibrary(): ProjectLibraryState {
  attachStorageListener();
  if (cache) return cache;

  const defaultState = (): ProjectLibraryState => {
    const fresh = createDefaultProject();
    return { projects: [fresh], activeProjectId: fresh.id };
  };

  const primaryRead = readKey(LIBRARY_KEY);
  if (!primaryRead.ok) {
    // Primary unreadable (≠ absent): in-memory fallbacks ONLY — never a
    // migration/recovery write over data we could not read. Subsequent
    // saves re-check via readKey and abort while reads keep failing.
    const backup = loadFromBackup();
    if (backup) return finishLoad(backup);
    const v1 = readV1Project();
    if (v1) return finishLoad({ projects: [v1], activeProjectId: v1.id });
    return finishLoad(defaultState());
  }
  const raw = primaryRead.value;
  // Remember exactly what is stored at boot: any later divergence means an
  // external (other-tab) write — see writeLibrary's cross-tab guard.
  lastKnownLibraryRaw = raw;
  if (raw !== null) {
    try {
      const state = tryParseState(raw);
      if (state) return finishLoad(state);
      // Parsed but no salvageable project — treat as corrupt.
      quarantineLibrary(raw);
    } catch (cause) {
      if (cause instanceof RoomoraError && cause.code === 'storage-version') {
        readOnlyFutureVersion = true;
        reportError(cause, 'library-load');
        reportStorageStatus({ lastError: cause.message });
        const backup = loadFromBackup();
        if (backup) return finishLoad(backup);
        const v1 = readV1Project();
        if (v1) return finishLoad({ projects: [v1], activeProjectId: v1.id });
        return finishLoad(defaultState());
      }
      quarantineLibrary(raw);
    }
    const backup = loadFromBackup();
    if (backup) return finishLoad(backup);
    const migrated = migrateFromV1();
    if (migrated) return finishLoad(migrated);
    return finishLoad(defaultState());
  }

  // No v2 payload yet: restore backup if present, else migrate v1, else default.
  const backup = loadFromBackup();
  if (backup) return finishLoad(backup);
  const migrated = migrateFromV1();
  if (migrated) return finishLoad(migrated);
  return finishLoad(defaultState());
}

/** The active project for store boot. Never throws. */
export function loadActiveProject(): DesignProject {
  const state = loadLibrary();
  return state.projects.find((p) => p.id === state.activeProjectId) ?? state.projects[0];
}

export function getLibraryState(): ProjectLibraryState {
  const state = loadLibrary();
  return { projects: [...state.projects], activeProjectId: state.activeProjectId };
}

export interface ProjectSummary {
  id: string;
  name: string;
  kind: DesignProject['kind'];
  width: number;
  depth: number;
  furnitureCount: number;
  updatedAt: number;
  isActive: boolean;
}

/** Derived list metadata (single source of truth stays the payloads). */
export function getProjectSummaries(): ProjectSummary[] {
  const state = loadLibrary();
  return state.projects.map((p) => ({
    id: p.id,
    name: p.name,
    kind: p.kind,
    width: p.dimensions.width,
    depth: p.dimensions.depth,
    furnitureCount: p.furniture.length,
    updatedAt: p.updatedAt,
    isActive: p.id === state.activeProjectId,
  }));
}

// --- active-project save (autosave backend) --------------------------------------

/**
 * Persist the currently active project (autosave / save-now path). The entry
 * matching `project.id` is replaced; an unknown id (e.g. a freshly imported
 * project before the S6 UI layer exists) is appended and made active — the
 * previous library content is preserved, never overwritten.
 */
export function saveActiveProject(project: DesignProject): boolean {
  if (externalConflict) {
    reportStorageStatus({ lastError: EXTERNAL_CONFLICT_ERROR });
    return false;
  }
  const state = loadLibrary();
  const next: ProjectLibraryState = {
    activeProjectId: project.id,
    projects: state.projects.some((p) => p.id === project.id)
      ? state.projects.map((p) => (p.id === project.id ? project : p))
      : [...state.projects, project],
  };
  // Task 033 (H1): the cache commits ONLY after a successful write, so a
  // failed save can never leave cache ahead of durable storage (phantom
  // projects/summaries that a reload would silently revert).
  if (migrationUnverified) {
    // Safe path: persist through the proven v1 envelope writer and keep the
    // migration notice visible. The next boot retries migration from the
    // (now latest) v1 snapshot.
    const ok = saveStoredProject(project);
    if (ok) {
      cache = next;
      clearPendingProjectSave();
      reportStorageStatus({ lastError: MIGRATION_UNVERIFIED_ERROR });
    }
    return ok;
  }
  const ok = writeLibrary(next);
  if (ok) {
    cache = next;
    clearPendingProjectSave();
  }
  return ok;
}

// --- library operations (module level; store/UI wiring lands in Commit B) --------

function replaceEntry(state: ProjectLibraryState, project: DesignProject): ProjectLibraryState {
  return {
    activeProjectId: state.activeProjectId,
    projects: state.projects.map((p) => (p.id === project.id ? project : p)),
  };
}

/**
 * Create a new project from the default template (decision D2) and activate
 * it. Returns null when the write fails — cache and storage then stay
 * exactly as they were (Task 033: no phantom entries).
 */
export function createLibraryProject(): DesignProject | null {
  const state = loadLibrary();
  const project = createDefaultProject();
  const next: ProjectLibraryState = {
    projects: [...state.projects, project],
    activeProjectId: project.id,
  };
  if (!writeLibrary(next)) return null;
  cache = next;
  return project;
}

/**
 * Switch the active project. Returns null when the id is unknown OR when
 * persisting the switch failed (active id in cache/storage then unchanged).
 */
export function openLibraryProject(id: string): DesignProject | null {
  const state = loadLibrary();
  const target = state.projects.find((p) => p.id === id);
  if (!target) return null;
  const next: ProjectLibraryState = { projects: state.projects, activeProjectId: id };
  if (!writeLibrary(next)) return null;
  cache = next;
  return target;
}

/**
 * Deep-copy a project: new project id, name + « (کپی)», fresh timestamps,
 * and regenerated furniture item ids (decision D3). Source is untouched.
 * The copy is NOT activated (matches the moh stack's behaviour).
 */
export function duplicateLibraryProject(id: string): DesignProject | null {
  const state = loadLibrary();
  const source = state.projects.find((p) => p.id === id);
  if (!source) return null;
  const now = Date.now();
  const copy: DesignProject = {
    ...source,
    id: uid(),
    name: `${source.name} (کپی)`,
    createdAt: now,
    updatedAt: now,
    dimensions: { ...source.dimensions },
    wall: { ...source.wall },
    floor: { ...source.floor },
    curtain: { ...source.curtain },
    bathroom: { ...source.bathroom },
    furniture: source.furniture.map((item) => ({
      ...item,
      id: uid(),
      position: [item.position[0], item.position[1], item.position[2]] as DesignProject['furniture'][number]['position'],
    })),
  };
  const next: ProjectLibraryState = {
    activeProjectId: state.activeProjectId,
    projects: [...state.projects, copy],
  };
  if (!writeLibrary(next)) return null;
  cache = next;
  return copy;
}

/** Rename any library entry (active or not). Empty names are refused. */
export function renameLibraryProject(id: string, name: string): boolean {
  const trimmed = name.trim();
  if (!trimmed) return false;
  const state = loadLibrary();
  const existing = state.projects.find((p) => p.id === id);
  if (!existing) return false;
  const next = replaceEntry(state, { ...existing, name: trimmed, updatedAt: Date.now() });
  if (!writeLibrary(next)) return false;
  cache = next;
  return true;
}

/**
 * Delete a project. Guards: unknown id → false; the last remaining project
 * can never be deleted → false. Deleting the active project activates the
 * most recently updated remaining project.
 */
export function deleteLibraryProject(id: string): boolean {
  const state = loadLibrary();
  if (!state.projects.some((p) => p.id === id)) return false;
  if (state.projects.length <= 1) return false;
  const remaining = state.projects.filter((p) => p.id !== id);
  let activeProjectId = state.activeProjectId;
  if (activeProjectId === id) {
    const mostRecent = remaining.reduce((a, b) => (b.updatedAt > a.updatedAt ? b : a));
    activeProjectId = mostRecent.id;
  }
  const next: ProjectLibraryState = { projects: remaining, activeProjectId };
  if (!writeLibrary(next)) return false;
  cache = next;
  return true;
}
