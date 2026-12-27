import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DesignProject } from '@/shared/contracts';
import { createDefaultProject } from '../defaults';
import {
  LIBRARY_BACKUP_KEY,
  LIBRARY_KEY,
  LIBRARY_QUARANTINE_PREFIX,
  createLibraryProject,
  deleteLibraryProject,
  duplicateLibraryProject,
  getLibraryState,
  getProjectSummaries,
  hasExternalLibraryConflict,
  loadActiveProject,
  loadLibrary,
  openLibraryProject,
  renameLibraryProject,
  resetLibraryCache,
  saveActiveProject,
  serializeLibrary,
  setLibraryStorageAdapter,
  unwrapLibrary,
  type LibraryStorageAdapter,
} from '../persistence/projectLibrary';
import {
  getProjectStorageAdapter,
  getStorageStatus,
  setProjectStorageAdapter,
  type ProjectStorageAdapter,
} from '../persistence/projectStorage';

// Task 024 (S6 Commit A) — v2 library: migration, recovery, independence,
// delete guards, corruption quarantine, future-version refusal, backup.

function memoryLibraryAdapter(): LibraryStorageAdapter & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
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

function memoryV1Adapter(): ProjectStorageAdapter {
  const map = new Map<string, string>();
  return {
    persistent: false,
    read: () => map.get('roomora-project-v1') ?? null,
    write: (v) => {
      map.set('roomora-project-v1', v);
    },
    remove: () => {
      map.delete('roomora-project-v1');
    },
  };
}

let lib: ReturnType<typeof memoryLibraryAdapter>;

function makeProject(overrides: Partial<DesignProject> = {}): DesignProject {
  return { ...createDefaultProject(), ...overrides };
}

function seedV1Envelope(project: DesignProject): string {
  const raw = JSON.stringify({ version: 1, savedAt: 1700000000000, project });
  getProjectStorageAdapter().write(raw);
  return raw;
}

function seedV2(projects: DesignProject[], activeProjectId: string): string {
  const raw = JSON.stringify({
    version: 2,
    savedAt: 1700000000000,
    activeProjectId,
    projects,
  });
  lib.set(LIBRARY_KEY, raw);
  return raw;
}

function readV2Envelope(): { version: number; activeProjectId: string; projects: DesignProject[] } {
  const raw = lib.get(LIBRARY_KEY);
  expect(raw).not.toBeNull();
  return JSON.parse(raw as string);
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined); // expected reportError logs
  lib = memoryLibraryAdapter();
  setProjectStorageAdapter(memoryV1Adapter());
  setLibraryStorageAdapter(lib);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('v1 → v2 migration', () => {
  it('migrates the v1 envelope, verifies the write, and leaves v1 byte-identical', () => {
    const legacy = makeProject({ id: 'p-legacy', name: 'پروژه قدیمی' });
    const v1Raw = seedV1Envelope(legacy);

    const active = loadActiveProject();
    expect(active.id).toBe('p-legacy');
    expect(active.name).toBe('پروژه قدیمی');

    // v1 snapshot untouched (rollback source preserved).
    expect(getProjectStorageAdapter().read()).toBe(v1Raw);

    // v2 written with the migrated project as active.
    const env = readV2Envelope();
    expect(env.version).toBe(2);
    expect(env.activeProjectId).toBe('p-legacy');
    expect(env.projects).toHaveLength(1);
    expect(env.projects[0].name).toBe('پروژه قدیمی');
  });

  it('migrates the legacy raw-project format (pre-envelope v1)', () => {
    const legacy = makeProject({ id: 'p-raw', name: 'خام قدیمی' });
    getProjectStorageAdapter().write(JSON.stringify(legacy));

    expect(loadActiveProject().name).toBe('خام قدیمی');
    expect(readV2Envelope().projects[0].id).toBe('p-raw');
  });

  it('starts from a default project when nothing is stored, writing only on save', () => {
    const active = loadActiveProject();
    expect(active.name).toBe('پذیرایی رومورا');
    expect(lib.get(LIBRARY_KEY)).toBeNull();

    expect(saveActiveProject({ ...active, name: 'اولین ذخیره' })).toBe(true);
    expect(readV2Envelope().projects[0].name).toBe('اولین ذخیره');
  });
});

describe('refresh recovery', () => {
  it('restores the active project after a simulated restart', () => {
    const first = loadActiveProject();
    saveActiveProject({ ...first, name: 'بازیابی‌شده', dimensions: { ...first.dimensions, width: 7.5 } });

    resetLibraryCache(); // simulate browser restart (storage survives)
    const restored = loadActiveProject();
    expect(restored.name).toBe('بازیابی‌شده');
    expect(restored.dimensions.width).toBe(7.5);
  });
});

describe('multi-project independence', () => {
  it('keeps projects fully independent across create/open/rename/save', () => {
    seedV2(
      [
        makeProject({ id: 'a', name: 'الف', dimensions: { width: 4, depth: 4, height: 2.8 } }),
        makeProject({ id: 'b', name: 'ب', dimensions: { width: 6, depth: 5, height: 2.8 } }),
      ],
      'a',
    );

    const openedB = openLibraryProject('b');
    expect(openedB?.name).toBe('ب');
    expect(saveActiveProject({ ...(openedB as DesignProject), name: 'ب-ویرایش' })).toBe(true);

    resetLibraryCache();
    const state = loadLibrary();
    const a = state.projects.find((p) => p.id === 'a');
    const b = state.projects.find((p) => p.id === 'b');
    expect(a?.name).toBe('الف');
    expect(a?.dimensions.width).toBe(4);
    expect(b?.name).toBe('ب-ویرایش');
    expect(b?.dimensions.width).toBe(6);
    expect(state.activeProjectId).toBe('b');

    const summaries = getProjectSummaries();
    expect(summaries.find((s) => s.id === 'a')?.isActive).toBe(false);
    expect(summaries.find((s) => s.id === 'b')?.isActive).toBe(true);
    expect(summaries.find((s) => s.id === 'a')?.width).toBe(4);
  });

  it('appending an unknown project id (import path) preserves existing library', () => {
    const existing = makeProject({ id: 'keep', name: 'میماند' });
    seedV2([existing], 'keep');

    const imported = makeProject({ id: 'imported-1', name: 'واردشده' });
    expect(saveActiveProject(imported)).toBe(true);

    const state = getLibraryState();
    expect(state.projects.map((p) => p.id)).toEqual(['keep', 'imported-1']);
    expect(state.activeProjectId).toBe('imported-1');
    expect(state.projects[0].name).toBe('میماند');
  });

  it('creates new projects from the default template and activates them', () => {
    seedV2([makeProject({ id: 'only', name: 'تکی' })], 'only');
    const created = createLibraryProject();
    expect(created).not.toBeNull();
    expect(created!.name).toBe('پذیرایی رومورا');
    const state = getLibraryState();
    expect(state.projects).toHaveLength(2);
    expect(state.activeProjectId).toBe(created!.id);
  });
});

describe('duplicate', () => {
  it('copies with a new id, « (کپی)» name, fresh furniture ids, source untouched', () => {
    const source = makeProject({ id: 'src', name: 'اصل' });
    seedV2([source], 'src');
    const sourceFurnitureIds = source.furniture.map((f) => f.id);

    const copy = duplicateLibraryProject('src');
    expect(copy).not.toBeNull();
    expect(copy?.id).not.toBe('src');
    expect(copy?.name).toBe('اصل (کپی)');
    const copyIds = new Set((copy as DesignProject).furniture.map((f) => f.id));
    for (const id of sourceFurnitureIds) expect(copyIds.has(id)).toBe(false);

    const state = getLibraryState();
    expect(state.projects).toHaveLength(2);
    expect(state.activeProjectId).toBe('src'); // copy is not activated
    expect(state.projects.find((p) => p.id === 'src')?.furniture.map((f) => f.id)).toEqual(sourceFurnitureIds);
    expect(duplicateLibraryProject('missing')).toBeNull();
  });
});

describe('rename + delete guards', () => {
  it('renames entries and refuses empty names', () => {
    seedV2([makeProject({ id: 'x', name: 'ایکس' })], 'x');
    expect(renameLibraryProject('x', '  ')).toBe(false);
    expect(renameLibraryProject('x', 'نام جدید')).toBe(true);
    expect(getLibraryState().projects[0].name).toBe('نام جدید');
    expect(renameLibraryProject('missing', 'چیزی')).toBe(false);
  });

  it('refuses to delete the last remaining project', () => {
    seedV2([makeProject({ id: 'last', name: 'آخرین' })], 'last');
    expect(deleteLibraryProject('last')).toBe(false);
    expect(getLibraryState().projects).toHaveLength(1);
    expect(deleteLibraryProject('missing')).toBe(false);
  });

  it('deleting the active project activates the most recently updated remaining one', () => {
    seedV2(
      [
        makeProject({ id: 'p1', name: 'یک', updatedAt: 100 }),
        makeProject({ id: 'p2', name: 'دو', updatedAt: 300 }),
        makeProject({ id: 'p3', name: 'سه', updatedAt: 200 }),
      ],
      'p1',
    );
    expect(deleteLibraryProject('p1')).toBe(true);
    const state = getLibraryState();
    expect(state.projects.map((p) => p.id)).toEqual(['p2', 'p3']);
    expect(state.activeProjectId).toBe('p2');

    // Deleting a non-active project keeps the active one.
    expect(deleteLibraryProject('p3')).toBe(true);
    expect(getLibraryState().activeProjectId).toBe('p2');
    // Now p2 is the last one — guard engages again.
    expect(deleteLibraryProject('p2')).toBe(false);
  });
});

describe('corruption handling', () => {
  it('quarantines corrupt v2 and falls back to the backup payload', () => {
    const backupProject = makeProject({ id: 'bak', name: 'پشتیبان' });
    lib.set(LIBRARY_BACKUP_KEY, JSON.stringify({ version: 2, savedAt: 1, activeProjectId: 'bak', projects: [backupProject] }));
    lib.set(LIBRARY_KEY, '{خراب');

    const active = loadActiveProject();
    expect(active.name).toBe('پشتیبان');

    const quarantined = lib.keys().filter((k) => k.startsWith(LIBRARY_QUARANTINE_PREFIX));
    expect(quarantined).toHaveLength(1);
    expect(lib.get(quarantined[0])).toBe('{خراب');
    expect(getStorageStatus().lastError).toBeTruthy();
  });

  it('quarantines corrupt v2 and migrates v1 when no backup exists', () => {
    seedV1Envelope(makeProject({ id: 'v1p', name: 'از v1' }));
    lib.set(LIBRARY_KEY, 'not json at all');

    expect(loadActiveProject().name).toBe('از v1');
    expect(lib.keys().some((k) => k.startsWith(LIBRARY_QUARANTINE_PREFIX))).toBe(true);
    expect(readV2Envelope().projects[0].id).toBe('v1p');
    // The recovery notice must survive the (successful) migration write.
    expect(getStorageStatus().lastError).toContain('خراب بود');
  });

  it('falls back to a default project when everything is corrupt/absent', () => {
    lib.set(LIBRARY_KEY, '{"version":2,"projects":"broken"}');
    const active = loadActiveProject();
    expect(active.name).toBe('پذیرایی رومورا');
    expect(lib.keys().some((k) => k.startsWith(LIBRARY_QUARANTINE_PREFIX))).toBe(true);
  });

  it('drops individual corrupt entries and keeps the valid projects', () => {
    const good1 = makeProject({ id: 'g1', name: 'خوب۱' });
    const good2 = makeProject({ id: 'g2', name: 'خوب۲' });
    lib.set(
      LIBRARY_KEY,
      JSON.stringify({ version: 2, savedAt: 1, activeProjectId: 'g2', projects: [good1, { junk: true }, good2] }),
    );
    const state = loadLibrary();
    expect(state.projects.map((p) => p.id)).toEqual(['g1', 'g2']);
    expect(state.activeProjectId).toBe('g2');
  });
});

describe('future schema version', () => {
  it('refuses future data read-only: fallback used, stored bytes untouched, saves rejected', () => {
    seedV1Envelope(makeProject({ id: 'v1p', name: 'نسخه قدیمی' }));
    const futureRaw = JSON.stringify({
      version: 99,
      savedAt: 1,
      activeProjectId: 'future-p',
      projects: [makeProject({ id: 'future-p', name: 'آینده' })],
    });
    lib.set(LIBRARY_KEY, futureRaw);

    // Falls back (in memory) to the v1 project without touching v2 bytes.
    const active = loadActiveProject();
    expect(active.name).toBe('نسخه قدیمی');
    expect(lib.get(LIBRARY_KEY)).toBe(futureRaw);
    expect(getStorageStatus().lastError).toBeTruthy();

    // Saves are refused while read-only; the future payload survives intact.
    expect(saveActiveProject({ ...active, name: 'تلاش ذخیره' })).toBe(false);
    expect(lib.get(LIBRARY_KEY)).toBe(futureRaw);
  });
});

describe('backup rotation', () => {
  it('preserves the previous good payload in the backup slot before overwriting', () => {
    const base = makeProject({ id: 'bk', name: 'نسخه یک' });
    seedV2([base], 'bk');

    expect(saveActiveProject({ ...base, name: 'نسخه دو' })).toBe(true);
    const backupRaw = lib.get(LIBRARY_BACKUP_KEY);
    expect(backupRaw).not.toBeNull();
    const backup = unwrapLibrary(backupRaw as string);
    const backupProjects = backup.entries as DesignProject[];
    expect(backupProjects[0].name).toBe('نسخه یک');
    expect(readV2Envelope().projects[0].name).toBe('نسخه دو');
  });
});

// Post-review hardening (PM, Task 024 fix commit): migration-verification
// gating + validated backup-before-overwrite with abort-on-failure.
describe('post-review hardening', () => {
  function tamperingLibraryAdapter(): LibraryStorageAdapter & { map: Map<string, string> } {
    const map = new Map<string, string>();
    return {
      map,
      persistent: false,
      get: (k) => map.get(k) ?? null,
      // Simulates a faulty/clobbered write layer for the primary key only.
      set: (k, v) => {
        map.set(k, k === LIBRARY_KEY ? '{"tampered":true}' : v);
      },
      remove: (k) => {
        map.delete(k);
      },
      keys: () => [...map.keys()],
    };
  }

  it('migration verification failure blocks v2 writes and saves via the safe v1 path', () => {
    const tamper = tamperingLibraryAdapter();
    setLibraryStorageAdapter(tamper);
    seedV1Envelope(makeProject({ id: 'mig', name: 'قبل از مهاجرت' }));

    // Migrated project is usable in memory, but the failure is reported.
    const active = loadActiveProject();
    expect(active.name).toBe('قبل از مهاجرت');
    expect(getStorageStatus().lastError).toContain('مهاجرت');
    const tamperedRaw = tamper.get(LIBRARY_KEY);
    expect(tamperedRaw).toBe('{"tampered":true}');

    // Autosave must NOT write v2 again — it persists through the v1 writer.
    expect(saveActiveProject({ ...active, name: 'ویرایش پس از خطا' })).toBe(true);
    expect(tamper.get(LIBRARY_KEY)).toBe(tamperedRaw);
    const v1env = JSON.parse(getProjectStorageAdapter().read() as string);
    expect(v1env.version).toBe(1);
    expect(v1env.project.name).toBe('ویرایش پس از خطا');
    // The migration notice survives the successful v1 save.
    expect(getStorageStatus().lastError).toContain('مهاجرت');

    // Other library writes are likewise refused on the v2 key.
    expect(renameLibraryProject(active.id, 'نام تازه')).toBe(false);
    expect(tamper.get(LIBRARY_KEY)).toBe(tamperedRaw);
  });

  it('backup-write failure aborts the primary overwrite and preserves the last good version', () => {
    const failing = memoryLibraryAdapter();
    const honestSet = failing.set;
    failing.set = (k, v) => {
      if (k === LIBRARY_BACKUP_KEY) throw new Error('quota exceeded (simulated)');
      honestSet(k, v);
    };
    setLibraryStorageAdapter(failing);
    lib = failing;

    const good = makeProject({ id: 'bk', name: 'نسخه سالم' });
    const goodRaw = seedV2([good], 'bk');
    const olderBackup = JSON.stringify({
      version: 2,
      savedAt: 1,
      activeProjectId: 'bk',
      projects: [makeProject({ id: 'bk', name: 'قدیمی‌تر' })],
    });
    failing.map.set(LIBRARY_BACKUP_KEY, olderBackup);

    const active = loadActiveProject();
    expect(active.name).toBe('نسخه سالم');

    // Backup cannot be created → overwrite aborted, primary + backup intact.
    expect(saveActiveProject({ ...active, name: 'نسخه جدید' })).toBe(false);
    expect(failing.get(LIBRARY_KEY)).toBe(goodRaw);
    expect(failing.get(LIBRARY_BACKUP_KEY)).toBe(olderBackup);
    expect(getStorageStatus().lastError).toBeTruthy();
  });

  it('recovery from backup: saving replaces the corrupt primary WITHOUT clobbering the healthy backup', () => {
    const backupProject = makeProject({ id: 'bak', name: 'پشتیبان سالم' });
    const backupRaw = JSON.stringify({
      version: 2,
      savedAt: 1,
      activeProjectId: 'bak',
      projects: [backupProject],
    });
    lib.set(LIBRARY_BACKUP_KEY, backupRaw);
    lib.set(LIBRARY_KEY, '{خراب');

    const active = loadActiveProject();
    expect(active.name).toBe('پشتیبان سالم');

    expect(saveActiveProject({ ...active, name: 'بازیابی و ذخیره' })).toBe(true);
    // The healthy backup slot was NOT overwritten with the corrupt bytes…
    expect(lib.get(LIBRARY_BACKUP_KEY)).toBe(backupRaw);
    // …while the primary now holds the recovered, edited state.
    expect(readV2Envelope().projects[0].name).toBe('بازیابی و ذخیره');
  });

  it('content-invalid primary (parses, zero salvageable projects) never overwrites the backup slot', () => {
    const backupProject = makeProject({ id: 'bak2', name: 'پشتیبان دوم' });
    const backupRaw = JSON.stringify({
      version: 2,
      savedAt: 1,
      activeProjectId: 'bak2',
      projects: [backupProject],
    });
    lib.set(LIBRARY_BACKUP_KEY, backupRaw);
    // Valid JSON + version 2 envelope, but no project survives normalisation:
    lib.set(
      LIBRARY_KEY,
      JSON.stringify({ version: 2, savedAt: 1, activeProjectId: 'x', projects: [{ junk: true }] }),
    );

    const active = loadActiveProject();
    expect(active.name).toBe('پشتیبان دوم');
    expect(saveActiveProject({ ...active, name: 'ذخیره دوم' })).toBe(true);
    expect(lib.get(LIBRARY_BACKUP_KEY)).toBe(backupRaw);
    expect(readV2Envelope().projects[0].name).toBe('ذخیره دوم');
  });
});

// Second-review fix: a READ failure must never be treated as "key absent".
// If LIBRARY_KEY cannot be read, saves abort without overwriting anything.
describe('read-error hardening (read failure ≠ absent)', () => {
  function flakyReadAdapter() {
    const map = new Map<string, string>();
    let failPrimaryReads = false;
    const adapter: LibraryStorageAdapter = {
      persistent: false,
      get: (k) => {
        if (failPrimaryReads && k === LIBRARY_KEY) throw new Error('read blocked (simulated)');
        return map.get(k) ?? null;
      },
      set: (k, v) => {
        map.set(k, v);
      },
      remove: (k) => {
        map.delete(k);
      },
      keys: () => [...map.keys()],
    };
    return {
      adapter,
      map,
      setFailPrimaryReads: (v: boolean) => {
        failPrimaryReads = v;
      },
    };
  }

  it('aborts the save without overwriting when the primary key cannot be read', () => {
    const flaky = flakyReadAdapter();
    setLibraryStorageAdapter(flaky.adapter);

    const good = makeProject({ id: 'rk', name: 'قبل از خطا' });
    const goodRaw = JSON.stringify({ version: 2, savedAt: 1, activeProjectId: 'rk', projects: [good] });
    flaky.map.set(LIBRARY_KEY, goodRaw);

    const active = loadActiveProject();
    expect(active.name).toBe('قبل از خطا');

    // Reads start failing: the save must stop — no blind overwrite, no backup.
    flaky.setFailPrimaryReads(true);
    expect(saveActiveProject({ ...active, name: 'نباید ذخیره شود' })).toBe(false);
    expect(flaky.map.get(LIBRARY_KEY)).toBe(goodRaw);
    expect(flaky.map.has(LIBRARY_BACKUP_KEY)).toBe(false);
    expect(getStorageStatus().lastError).toBeTruthy();

    // Once reads work again, saving proceeds (and now snapshots the backup).
    flaky.setFailPrimaryReads(false);
    expect(saveActiveProject({ ...active, name: 'پس از رفع خطا' })).toBe(true);
    expect(JSON.parse(flaky.map.get(LIBRARY_KEY) as string).projects[0].name).toBe('پس از رفع خطا');
    expect(flaky.map.get(LIBRARY_BACKUP_KEY)).toBe(goodRaw);
  });

  it('boots from backup in memory when the primary is unreadable, without writing over it', () => {
    const flaky = flakyReadAdapter();
    setLibraryStorageAdapter(flaky.adapter);

    const backupProject = makeProject({ id: 'bak3', name: 'پشتیبان خوانا' });
    const backupRaw = JSON.stringify({
      version: 2,
      savedAt: 1,
      activeProjectId: 'bak3',
      projects: [backupProject],
    });
    flaky.map.set(LIBRARY_BACKUP_KEY, backupRaw);
    const unreadablePrimary = JSON.stringify({
      version: 2,
      savedAt: 1,
      activeProjectId: 'ghost',
      projects: [makeProject({ id: 'ghost', name: 'ناخوانا' })],
    });
    flaky.map.set(LIBRARY_KEY, unreadablePrimary);
    flaky.setFailPrimaryReads(true);

    // Fallback is in-memory only: backup state loads, nothing is written.
    const active = loadActiveProject();
    expect(active.name).toBe('پشتیبان خوانا');
    expect(flaky.map.get(LIBRARY_KEY)).toBe(unreadablePrimary);
    expect(getProjectStorageAdapter().read()).toBeNull(); // no migration write happened

    // Saves stay blocked while reads fail; primary and backup remain intact.
    expect(saveActiveProject({ ...active, name: 'تلاش ذخیره' })).toBe(false);
    expect(flaky.map.get(LIBRARY_KEY)).toBe(unreadablePrimary);
    expect(flaky.map.get(LIBRARY_BACKUP_KEY)).toBe(backupRaw);
  });
});

// Task 033 (H1) — write-then-commit: a failed write must leave cache and
// durable storage exactly as they were, and report failure honestly.
describe('write-failure consistency (Task 033)', () => {
  function installFailingWrites(): void {
    setLibraryStorageAdapter({
      persistent: false,
      get: (k) => lib.map.get(k) ?? null,
      set: () => {
        throw new Error('QuotaExceededError (simulated)');
      },
      remove: (k) => {
        lib.map.delete(k);
      },
      keys: () => [...lib.map.keys()],
    });
  }

  it('create/duplicate/open/rename/delete/save all leave cache + storage untouched when writes fail', () => {
    seedV2(
      [makeProject({ id: 'a', name: 'الف' }), makeProject({ id: 'b', name: 'ب' })],
      'a',
    );
    loadLibrary();
    const rawBefore = lib.get(LIBRARY_KEY);
    const cacheBefore = getLibraryState();

    installFailingWrites();

    expect(createLibraryProject()).toBeNull();
    expect(duplicateLibraryProject('a')).toBeNull();
    expect(openLibraryProject('b')).toBeNull();
    expect(renameLibraryProject('b', 'نام تازه')).toBe(false);
    expect(deleteLibraryProject('b')).toBe(false);
    expect(saveActiveProject({ ...cacheBefore.projects[0], name: 'ویرایش' })).toBe(false);

    // Cache and durable storage are exactly as before every failed op:
    // no phantom project, no lost entry, no premature switch or rename.
    const cacheAfter = getLibraryState();
    expect(cacheAfter.activeProjectId).toBe(cacheBefore.activeProjectId);
    expect(cacheAfter.projects.map((p) => [p.id, p.name])).toEqual(
      cacheBefore.projects.map((p) => [p.id, p.name]),
    );
    expect(lib.get(LIBRARY_KEY)).toBe(rawBefore);
    // ...and the failure is visible in StorageStatus, not silent.
    expect(getStorageStatus().lastError).toBeTruthy();
  });
});

// Task 033 (C1, MVP) — another tab's write must never be silently overwritten
// by this tab's stale whole-library snapshot.
describe('cross-tab conflict guard (Task 033)', () => {
  it('refuses to overwrite an external write, keeps the newer bytes, and recovers on reload', () => {
    seedV2([makeProject({ id: 'a', name: 'الف' })], 'a');
    const mine = loadActiveProject(); // this tab's boot: cache + fingerprint

    // Tab B (simulated via the shared backing storage) saves a newer library:
    const rawB = serializeLibrary({
      projects: [makeProject({ id: 'b', name: 'ب' }), makeProject({ id: 'a', name: 'الف جدید' })],
      activeProjectId: 'b',
    });
    lib.set(LIBRARY_KEY, rawB);

    // This tab's save is refused; tab B's bytes stay byte-identical.
    expect(saveActiveProject({ ...mine, name: 'ویرایش تب الف' })).toBe(false);
    expect(lib.get(LIBRARY_KEY)).toBe(rawB);
    expect(hasExternalLibraryConflict()).toBe(true);
    expect(getStorageStatus().lastError).toContain('تب دیگری');

    // Library ops are refused too (no phantom create over the conflict):
    expect(createLibraryProject()).toBeNull();
    expect(lib.get(LIBRARY_KEY)).toBe(rawB);

    // Cache still holds this tab's snapshot — nothing merged silently:
    expect(getLibraryState().projects.map((p) => p.id)).toEqual(['a']);

    // Reload recovery: a fresh boot adopts tab B's library intact.
    resetLibraryCache();
    const loaded = loadLibrary();
    expect(loaded.activeProjectId).toBe('b');
    expect(loaded.projects.map((p) => p.id)).toEqual(['b', 'a']);
    expect(loaded.projects.find((p) => p.id === 'a')?.name).toBe('الف جدید');
  });

  it('raises the conflict from a storage event before any save attempt', () => {
    // This file runs in the node environment (no window): install a minimal
    // EventTarget as `window` for this test only — the listener attaches to
    // it exactly as it would to a real browser window.
    const fakeWindow = new EventTarget();
    (globalThis as unknown as { window?: unknown }).window = fakeWindow;
    try {
      seedV2([makeProject({ id: 'a', name: 'الف' })], 'a');
      loadActiveProject();

      const ev = new Event('storage');
      Object.assign(ev, { key: LIBRARY_KEY });
      fakeWindow.dispatchEvent(ev);

      expect(hasExternalLibraryConflict()).toBe(true);
      expect(getStorageStatus().lastError).toContain('تب دیگری');
      const mine = loadActiveProject();
      expect(saveActiveProject({ ...mine, name: 'تلاش' })).toBe(false);
    } finally {
      resetLibraryCache();
      delete (globalThis as unknown as { window?: unknown }).window;
    }
  });
});
