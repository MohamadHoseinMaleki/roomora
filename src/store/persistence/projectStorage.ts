import type { StoreApi } from 'zustand';
import type { DesignProject, RoomoraStore } from '@/shared/contracts';
import { RoomoraError, reportError, safeJsonParse } from '@/lib/errors';
import { normalizeProject } from '../validation';
import { createDefaultProject } from '../defaults';

// ---------------------------------------------------------------------------
// Project persistence (Task 005) — LocalStorage save/restore, versioned.
// ---------------------------------------------------------------------------
// On-disk format (key unchanged): an envelope
//   { "version": 1, "savedAt": <epoch>, "project": <DesignProject> }
// Legacy values (pre-Task-005: the raw project JSON under the same key)
// are still recognised and migrated transparently on load; the next save
// rewrites them in envelope form. Schema changes must bump SCHEMA_VERSION
// and add a migration branch in `unwrapStored` — never break old saves.
//
// Failure policy (no silent swallowing):
//  - localStorage unavailable (private mode / SSR): in-memory adapter,
//    status.persistent = false, surfaced in the Project panel.
//  - write/read failures: reported via reportError + status.lastError.
//  - corrupt stored data: reported, caller falls back to a default project.
// ---------------------------------------------------------------------------

export const STORAGE_KEY = 'roomora-project-v1';
export const SCHEMA_VERSION = 1;
const SAVE_DEBOUNCE_MS = 200;

export interface ProjectStorageAdapter {
  read(): string | null;
  write(value: string): void;
  remove(): void;
  readonly persistent: boolean;
}

export interface StorageStatus {
  /** true when backed by real localStorage (survives reload) */
  persistent: boolean;
  /** epoch of last successful save, or null */
  lastSavedAt: number | null;
  /** last failure message (Persian, user-facing), or null */
  lastError: string | null;
}

interface StoredEnvelope {
  version: number;
  savedAt: number;
  project: unknown;
}

// --- adapters ---------------------------------------------------------------

function createMemoryAdapter(): ProjectStorageAdapter {
  const map = new Map<string, string>();
  return {
    persistent: false,
    read: () => map.get(STORAGE_KEY) ?? null,
    write: (v) => {
      map.set(STORAGE_KEY, v);
    },
    remove: () => {
      map.delete(STORAGE_KEY);
    },
  };
}

function createDefaultAdapter(): ProjectStorageAdapter {
  try {
    if (typeof localStorage === 'undefined') return createMemoryAdapter();
    const probe = '__roomora_probe__';
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
    return {
      persistent: true,
      read: () => localStorage.getItem(STORAGE_KEY),
      write: (v) => localStorage.setItem(STORAGE_KEY, v),
      remove: () => localStorage.removeItem(STORAGE_KEY),
    };
  } catch {
    return createMemoryAdapter();
  }
}

let adapter: ProjectStorageAdapter = createDefaultAdapter();

/** Test/SSR seam: swap the storage backend (e.g. memory in unit tests). */
export function setProjectStorageAdapter(next: ProjectStorageAdapter): void {
  adapter = next;
  notifyStatus();
}

export function getProjectStorageAdapter(): ProjectStorageAdapter {
  return adapter;
}

// --- status (observable by the Project panel via useSyncExternalStore) ------

let status: StorageStatus = {
  persistent: adapter.persistent,
  lastSavedAt: null,
  lastError: null,
};
const statusListeners = new Set<() => void>();

function setStatus(patch: Partial<StorageStatus>): void {
  status = { ...status, ...patch };
  notifyStatus();
}

/**
 * Status reporting seam for the S6 library module (`projectLibrary.ts`),
 * which shares this single observable status object with the v1 writer.
 * Additive export — the v1 API surface is unchanged.
 */
export function reportStorageStatus(patch: Partial<StorageStatus>): void {
  setStatus(patch);
}
function notifyStatus(): void {
  statusListeners.forEach((fn) => fn());
}
export function subscribeStorageStatus(onChange: () => void): () => void {
  statusListeners.add(onChange);
  return () => {
    statusListeners.delete(onChange);
  };
}
export function getStorageStatus(): StorageStatus {
  return status;
}

// --- (de)serialisation ------------------------------------------------------

export function serializeProject(project: DesignProject): string {
  const envelope: StoredEnvelope = {
    version: SCHEMA_VERSION,
    savedAt: Date.now(),
    project,
  };
  return JSON.stringify(envelope);
}

/** Accepts both the v1 envelope and the legacy raw-project format. */
export function unwrapStored(rawText: string): { candidate: unknown; savedAt: number | null } {
  const parsed = safeJsonParse<unknown>(rawText);
  if (!parsed.ok) throw parsed.error;
  const value = parsed.value;
  if (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    'project' in value &&
    'version' in value
  ) {
    const env = value as StoredEnvelope;
    if (typeof env.version === 'number' && env.version > SCHEMA_VERSION) {
      throw new RoomoraError(
        'storage-version',
        `نسخه داده ذخیره‌شده (${env.version}) از نسخه برنامه (${SCHEMA_VERSION}) جدیدتر است.`,
      );
    }
    return { candidate: env.project, savedAt: typeof env.savedAt === 'number' ? env.savedAt : null };
  }
  // Legacy (pre-Task-005): raw DesignProject JSON.
  return { candidate: value, savedAt: null };
}

/** Load + validate the stored project. Null when nothing is stored. */
export function loadStoredProject(
  defaults: DesignProject = createDefaultProject(),
): DesignProject | null {
  let raw: string | null;
  try {
    raw = adapter.read();
  } catch (cause) {
    reportError(cause, 'storage-read');
    setStatus({ lastError: 'خواندن داده ذخیره‌شده ممکن نشد.' });
    return null;
  }
  if (!raw) return null;
  try {
    const { candidate, savedAt } = unwrapStored(raw);
    const result = normalizeProject(candidate, defaults);
    if (!result.ok) {
      reportError(new RoomoraError('storage-invalid', result.errors.join(' ')), 'storage-load');
      setStatus({ lastError: 'داده ذخیره‌شده خراب بود و پروژه پیش‌فرض بارگذاری شد.' });
      return null;
    }
    if (savedAt) setStatus({ lastSavedAt: savedAt, lastError: null });
    return result.project;
  } catch (cause) {
    reportError(cause, 'storage-load');
    setStatus({ lastError: 'داده ذخیره‌شده خوانا نبود و پروژه پیش‌فرض بارگذاری شد.' });
    return null;
  }
}

/** Persist now (synchronous). Returns success. */
export function saveStoredProject(project: DesignProject): boolean {
  try {
    adapter.write(serializeProject(project));
    setStatus({ lastSavedAt: Date.now(), lastError: null, persistent: adapter.persistent });
    return true;
  } catch (cause) {
    reportError(cause, 'storage-write');
    setStatus({ lastError: 'ذخیره تغییرات در حافظه مرورگر ممکن نشد.' });
    return false;
  }
}

export function clearStoredProject(): void {
  try {
    adapter.remove();
    setStatus({ lastSavedAt: null, lastError: null });
  } catch (cause) {
    reportError(cause, 'storage-clear');
  }
}

// --- store attachment (autosave) -------------------------------------------

// --- pending-save registry (Task 033) -----------------------------------------
// The attachment below registers its pending flush/clear callbacks here so
// store actions can synchronously flush the current project BEFORE switching
// away from it (no edit is stranded in the debounce window), and so a saver
// that just wrote successfully (manual save included) can cancel the armed
// timer instead of writing the same project twice. Exactly one attachment
// is live in the app (see useRoomoraStore); dispose clears the registry.
let pendingFlush: (() => boolean) | null = null;
let pendingClear: (() => void) | null = null;

/**
 * Flush a pending debounced save right now. Returns true when nothing is
 * pending/dirty or the save succeeded; false when the save failed (the
 * project stays dirty, so a later flush retries it).
 */
export function flushPendingProjectSave(): boolean {
  return pendingFlush ? pendingFlush() : true;
}

/**
 * Cancel the pending debounce timer and mark the project saved. Called by
 * the persistence saver after a successful write (manual saves included) —
 * afterwards no timer remains that could rewrite the project.
 */
export function clearPendingProjectSave(): void {
  pendingClear?.();
}

/**
 * Autosave wiring: subscribes to the store and persists whenever the
 * `project` reference changes (selection/drag-flag changes alone do not
 * save). Writes are debounced; a pending write is flushed on page hide.
 * Returns a dispose function.
 */
export function attachProjectPersistence(
  store: StoreApi<RoomoraStore>,
  opts: {
    debounceMs?: number;
    /** Persistence backend for the active project (S6: the v2 library). */
    saver?: (project: DesignProject) => boolean;
  } = {},
): () => void {
  const debounceMs = opts.debounceMs ?? SAVE_DEBOUNCE_MS;
  const saver = opts.saver ?? saveStoredProject;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let dirty = false;

  const flush = (): boolean => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    const ok = saver(store.getState().project);
    if (ok) dirty = false;
    return ok;
  };

  pendingFlush = () => (dirty ? flush() : true);
  pendingClear = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    dirty = false;
  };

  const unsubscribe = store.subscribe((state, prev) => {
    if (state.project === prev.project) return;
    dirty = true;
    if (timer) clearTimeout(timer);
    timer = setTimeout(flush, debounceMs);
  });

  const flushOnHide = () => {
    if (dirty && typeof document !== 'undefined' && document.visibilityState === 'hidden') flush();
  };
  const flushOnUnload = () => {
    if (dirty) flush();
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', flushOnUnload);
    document.addEventListener('visibilitychange', flushOnHide);
  }

  return () => {
    unsubscribe();
    if (timer) clearTimeout(timer);
    timer = null;
    pendingFlush = null;
    pendingClear = null;
    if (typeof window !== 'undefined') {
      window.removeEventListener('beforeunload', flushOnUnload);
      document.removeEventListener('visibilitychange', flushOnHide);
    }
  };
}
