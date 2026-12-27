import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DesignProject } from '@/shared/contracts';
import { createDefaultProject } from '../defaults';
import { useRoomoraStore } from '../useRoomoraStore';
import {
  LIBRARY_KEY,
  getProjectSummaries,
  resetLibraryCache,
  saveActiveProject,
  setLibraryStorageAdapter,
  type LibraryStorageAdapter,
} from '../persistence/projectLibrary';
import {
  clearPendingProjectSave,
  setProjectStorageAdapter,
  type ProjectStorageAdapter,
} from '../persistence/projectStorage';

// Task 025 (S6 Commit B) — store-level integration of the library actions:
// create / open / duplicate / rename / delete wired through the canonical
// store onto the Commit A persistence module. The store singleton is reset
// per test via fresh in-memory adapters + an explicit library seed.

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

const store = useRoomoraStore;
let lib: ReturnType<typeof memoryLibraryAdapter>;

function makeProject(overrides: Partial<DesignProject> = {}): DesignProject {
  return { ...createDefaultProject(), ...overrides };
}

function seedLibrary(projects: DesignProject[], activeProjectId: string): void {
  lib.map.set(
    LIBRARY_KEY,
    JSON.stringify({ version: 2, savedAt: 1, activeProjectId, projects }),
  );
}

/** Simulate the autosave debounce flush (store edits → library entry). */
function flushSave(): void {
  saveActiveProject(store.getState().project);
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  lib = memoryLibraryAdapter();
  setProjectStorageAdapter(memoryV1Adapter());
  setLibraryStorageAdapter(lib);
  const baseProject = makeProject({
    id: 'base',
    name: 'پروژه پایه',
    dimensions: { width: 4, depth: 4, height: 2.8 },
  });
  seedLibrary([baseProject], 'base');
  // Fresh-boot simulation (Task 033): reset Zustand directly and cancel any
  // pending autosave left by the previous test, so openProject's pre-flush
  // can never inject the previous test's project into this seed.
  store.setState({
    project: { ...baseProject, furniture: [...baseProject.furniture] },
    selectedId: null,
  });
  clearPendingProjectSave();
  store.getState().openProject('base');
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('createProject', () => {
  it('creates from the default template, activates it in store + library, keeps the previous project', () => {
    store.getState().createProject();
    const s = store.getState();
    expect(s.project.id).not.toBe('base');
    expect(s.project.name).toBe('پذیرایی رومورا');
    expect(s.selectedId).toBeNull();

    const summaries = getProjectSummaries();
    expect(summaries.map((x) => x.id)).toContain('base');
    expect(summaries.find((x) => x.id === s.project.id)?.isActive).toBe(true);
    expect(summaries.find((x) => x.id === 'base')?.isActive).toBe(false);
  });
});

describe('openProject', () => {
  it('switches the store content to the chosen project and persists the switch', () => {
    store.getState().createProject();
    const secondId = store.getState().project.id;
    store.getState().renameProject(secondId, 'پروژه دوم');
    store.getState().setDimensions({ width: 8 });
    flushSave();

    store.getState().openProject('base');
    const after = store.getState();
    expect(after.project.id).toBe('base');
    expect(after.project.name).toBe('پروژه پایه');
    expect(after.project.dimensions.width).toBe(4);
    expect(after.selectedId).toBeNull();
    expect(getProjectSummaries().find((x) => x.id === 'base')?.isActive).toBe(true);

    // And back — edits to the second project survived the round trip.
    store.getState().openProject(secondId);
    expect(store.getState().project.dimensions.width).toBe(8);
  });

  it('ignores unknown ids without touching the store', () => {
    const before = store.getState().project;
    store.getState().openProject('does-not-exist');
    expect(store.getState().project.id).toBe(before.id);
    expect(store.getState().project.name).toBe(before.name);
  });
});

describe('duplicateProject', () => {
  it('adds a copy (new ids everywhere) without changing the active project', () => {
    const baseFurnitureIds = new Set(store.getState().project.furniture.map((f) => f.id));
    expect(store.getState().duplicateProject('base')).toBe(true);

    const summaries = getProjectSummaries();
    expect(summaries).toHaveLength(2);
    const copy = summaries.find((x) => x.name === 'پروژه پایه (کپی)');
    expect(copy).toBeDefined();
    expect(copy?.isActive).toBe(false);
    expect(store.getState().project.id).toBe('base');

    // Furniture ids in the stored copy are all fresh (via a reopened read).
    store.getState().openProject(copy!.id);
    for (const item of store.getState().project.furniture) {
      expect(baseFurnitureIds.has(item.id)).toBe(false);
    }
  });

  it('returns false for unknown ids', () => {
    expect(store.getState().duplicateProject('nope')).toBe(false);
    expect(getProjectSummaries()).toHaveLength(1);
  });
});

describe('renameProject', () => {
  it('renames an inactive project in the library only', () => {
    store.getState().createProject();
    const activeId = store.getState().project.id;
    expect(store.getState().renameProject('base', 'نام تازه')).toBe(true);
    expect(getProjectSummaries().find((x) => x.id === 'base')?.name).toBe('نام تازه');
    expect(store.getState().project.id).toBe(activeId);
    expect(store.getState().project.name).not.toBe('نام تازه');
  });

  it('renames the active project through the store (header stays in sync)', () => {
    expect(store.getState().renameProject('base', 'نام فعال')).toBe(true);
    expect(store.getState().project.name).toBe('نام فعال');
  });

  it('refuses empty names on both paths', () => {
    expect(store.getState().renameProject('base', '   ')).toBe(false);
    expect(store.getState().project.name).toBe('پروژه پایه');
    expect(store.getState().renameProject('missing', 'چیزی')).toBe(false);
  });
});

describe('deleteProject', () => {
  it('deletes an inactive project without touching the store', () => {
    store.getState().createProject();
    const activeId = store.getState().project.id;
    expect(store.getState().deleteProject('base')).toBe(true);
    expect(getProjectSummaries().map((x) => x.id)).toEqual([activeId]);
    expect(store.getState().project.id).toBe(activeId);
  });

  it('deleting the active project activates the most recently updated remaining one', () => {
    seedLibrary(
      [
        makeProject({ id: 'p1', name: 'یک', updatedAt: 100 }),
        makeProject({ id: 'p2', name: 'دو', updatedAt: 300 }),
        makeProject({ id: 'p3', name: 'سه', updatedAt: 200 }),
      ],
      'p1',
    );
    resetLibraryCache();
    // Fresh-boot again after reseeding (Task 033): drop the previous
    // project's pending autosave so openProject's pre-flush cannot append
    // it to this seed (its fresh updatedAt would win the delete below).
    store.setState({ project: makeProject({ id: 'p1' }), selectedId: null });
    clearPendingProjectSave();
    store.getState().openProject('p1');
    expect(store.getState().project.id).toBe('p1');

    expect(store.getState().deleteProject('p1')).toBe(true);
    expect(store.getState().project.id).toBe('p2'); // updatedAt 300 wins
    expect(store.getState().selectedId).toBeNull();

    expect(store.getState().deleteProject('p2')).toBe(true);
    expect(store.getState().project.id).toBe('p3');
  });

  it('refuses to delete the last remaining project (data-loss guard)', () => {
    expect(store.getState().deleteProject('base')).toBe(false);
    expect(getProjectSummaries()).toHaveLength(1);
    expect(store.getState().project.id).toBe('base');
    expect(store.getState().deleteProject('missing')).toBe(false);
  });
});

describe('durability + reset semantics', () => {
  it('library operations survive a simulated restart and reopen correctly', () => {
    store.getState().createProject();
    const secondId = store.getState().project.id;
    store.getState().renameProject(secondId, 'ماندگار');
    flushSave();

    resetLibraryCache(); // simulate browser restart (storage survives)
    const summaries = getProjectSummaries();
    expect(summaries).toHaveLength(2);
    expect(summaries.find((x) => x.id === secondId)?.name).toBe('ماندگار');

    store.getState().openProject(secondId);
    expect(store.getState().project.name).toBe('ماندگار');
  });

  it('resetProject resets content in the same library slot (no new entry on autosave)', () => {
    store.getState().renameProject('base', 'اسلات من');
    store.getState().setDimensions({ width: 9 });
    flushSave();
    const countBefore = getProjectSummaries().length;

    store.getState().resetProject();
    const after = store.getState();
    expect(after.project.id).toBe('base');
    expect(after.project.name).toBe('اسلات من');
    expect(after.project.dimensions.width).not.toBe(9);

    flushSave();
    expect(getProjectSummaries()).toHaveLength(countBefore);
  });
});

// Task 033 — storage reliability at the store seam: pending autosave is
// flushed before switching, manual saves cancel the debounce timer, and a
// failed write reports false without touching store/cache/storage.
describe('storage reliability (Task 033)', () => {
  function reseed(projects: DesignProject[], activeProjectId: string): void {
    seedLibrary(projects, activeProjectId);
    resetLibraryCache();
    store.setState({ project: makeProject({ id: activeProjectId }), selectedId: null });
    clearPendingProjectSave();
  }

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

  it('edit then open another project before the debounce: the edit is flushed synchronously', () => {
    vi.useFakeTimers();
    try {
      reseed(
        [makeProject({ id: 'a', name: 'الف' }), makeProject({ id: 'b', name: 'ب' })],
        'a',
      );
      expect(store.getState().openProject('a')).toBe(true);

      store.getState().setName('ویرایش فوری'); // dirty; debounce timer armed
      expect(store.getState().openProject('b')).toBe(true);

      // Flushed by openProject itself — no timer advance needed:
      expect(getProjectSummaries().find((x) => x.id === 'a')?.name).toBe('ویرایش فوری');
      expect(store.getState().project.id).toBe('b');

      // And no stale timer lands afterwards to corrupt either project:
      vi.advanceTimersByTime(1000);
      expect(getProjectSummaries().find((x) => x.id === 'a')?.name).toBe('ویرایش فوری');
      expect(getProjectSummaries().find((x) => x.id === 'b')?.name).toBe('ب');
      expect(store.getState().project.id).toBe('b');
    } finally {
      vi.useRealTimers();
    }
  });

  it('manual save cancels the pending debounce (no second write afterwards)', () => {
    vi.useFakeTimers();
    try {
      const setSpy = vi.spyOn(lib, 'set');
      const primaryWrites = () =>
        setSpy.mock.calls.filter(([k]) => k === LIBRARY_KEY).length;

      store.getState().setName('ذخیره دستی'); // arms the debounce timer
      expect(saveActiveProject(store.getState().project)).toBe(true); // manual save path
      const afterManual = primaryWrites();
      expect(afterManual).toBeGreaterThan(0);

      vi.advanceTimersByTime(1000);
      expect(primaryWrites()).toBe(afterManual); // timer was cancelled
      expect(getProjectSummaries().find((x) => x.id === 'base')?.name).toBe('ذخیره دستی');
    } finally {
      vi.useRealTimers();
    }
  });

  it('failed create returns false and leaves store + library untouched', () => {
    installFailingWrites();
    const beforeId = store.getState().project.id;

    expect(store.getState().createProject()).toBe(false);
    expect(store.getState().project.id).toBe(beforeId);
    expect(getProjectSummaries()).toHaveLength(1);
    expect(getProjectSummaries()[0]?.id).toBe('base');
  });

  it('failed active rename returns false and keeps the old name in the store', () => {
    installFailingWrites();
    const beforeName = store.getState().project.name;

    expect(store.getState().renameProject('base', 'نام جدید')).toBe(false);
    expect(store.getState().project.name).toBe(beforeName);
  });
});
