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
  loadActiveProject,
  loadLibrary,
  openLibraryProject,
  renameLibraryProject,
  resetLibraryCache,
  saveActiveProject,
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
    expect(created.name).toBe('پذیرایی رومورا');
    const state = getLibraryState();
    expect(state.projects).toHaveLength(2);
    expect(state.activeProjectId).toBe(created.id);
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
