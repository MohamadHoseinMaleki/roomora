import type { DesignProject, RoomoraStore } from '@/shared/contracts';
import { makePresetItems } from '@/data/presets';
import { uid } from '@/lib/utils';
import { createDefaultProject, kindDefaultsForPreset } from '../defaults';
import {
  createLibraryProject,
  deleteLibraryProject,
  duplicateLibraryProject,
  getLibraryState,
  openLibraryProject,
  renameLibraryProject,
  saveActiveProject,
} from '../persistence/projectLibrary';
import { flushPendingProjectSave } from '../persistence/projectStorage';
import { normalizeProject } from '../validation';
import { clampItemInside } from './furnitureSlice';
import { touch, type Slice } from './shared';

// ---------------------------------------------------------------------------
// Project module (Task 005): name, preset application, load/reset.
// S6 Commit B (Task 025) adds the multi-project library actions, which
// delegate persistence to ./persistence/projectLibrary (Commit A) and keep
// `state.project` as a copy of the ACTIVE library entry — so opening another
// project never loses the previous one (it stays saved in the library), and
// creating one is non-destructive. Whole-project operations clear selection.
// Task 033: every library action flushes the pending debounced autosave
// first and returns the REAL write result — false means cache, store and
// storage were all left exactly as they were (no phantom success).
// ---------------------------------------------------------------------------

/** Copy of a library entry for the store (edits spread; furniture copied). */
function activeCopy(project: DesignProject): DesignProject {
  return { ...project, furniture: [...project.furniture] };
}

export const createProjectSlice: Slice<
  Pick<
    RoomoraStore,
    | 'setName'
    | 'applyPreset'
    | 'loadProject'
    | 'resetProject'
    | 'openProject'
    | 'createProject'
    | 'duplicateProject'
    | 'deleteProject'
    | 'renameProject'
  >
> = (set, get) => ({
  setName: (name) =>
    set((s) => ({ project: touch({ ...s.project, name }) })),

  applyPreset: (preset) =>
    set((s) => {
      const dimensions = { width: preset.width, depth: preset.depth, height: preset.height };
      const items = makePresetItems(preset, uid).map((it) => clampItemInside(it, dimensions));
      return {
        selectedId: null,
        project: touch({
          ...s.project,
          ...kindDefaultsForPreset(preset.kind),
          kind: preset.kind,
          dimensions,
          lighting: preset.lighting,
          bathroom:
            preset.kind === 'bathroom'
              ? { ...s.project.bathroom, enabled: true }
              : { ...s.project.bathroom, enabled: false },
          furniture: items,
        }),
      };
    }),

  loadProject: (project) => {
    // Import path: flush pending edits of the outgoing project first so
    // they are never stranded in the debounce window (Task 033).
    flushPendingProjectSave();
    set(() => {
      const result = normalizeProject(project, createDefaultProject());
      const base = result.ok ? result.project : createDefaultProject();
      return { selectedId: null, project: touch(base) };
    });
  },

  resetProject: () =>
    set((s) => {
      // Reset the ACTIVE project's content in place (same library slot:
      // id/createdAt/name preserved) so the reset overwrites this project
      // instead of silently appending a new library entry on autosave.
      const fresh = createDefaultProject();
      return {
        selectedId: null,
        project: {
          ...fresh,
          id: s.project.id,
          createdAt: s.project.createdAt,
          name: s.project.name,
        },
      };
    }),

  // --- multi-project library (S6 Commit B) -----------------------------------
  // The library module is the single writer for the projects collection;
  // these actions mirror its active entry into `state.project`.

  openProject: (id) => {
    flushPendingProjectSave();
    const target = openLibraryProject(id);
    if (!target) return false;
    set({ selectedId: null, project: activeCopy(target) });
    return true;
  },

  createProject: () => {
    flushPendingProjectSave();
    const created = createLibraryProject();
    if (!created) return false;
    set({ selectedId: null, project: activeCopy(created) });
    return true;
  },

  duplicateProject: (id) => {
    flushPendingProjectSave();
    return duplicateLibraryProject(id) !== null;
  },

  deleteProject: (id) => {
    flushPendingProjectSave();
    const wasActive = get().project.id === id;
    const removed = deleteLibraryProject(id);
    if (!removed) return false;
    if (wasActive) {
      const state = getLibraryState();
      const next =
        state.projects.find((p) => p.id === state.activeProjectId) ?? state.projects[0];
      if (next) set({ selectedId: null, project: activeCopy(next) });
    }
    return true;
  },

  renameProject: (id, name) => {
    const trimmed = name.trim();
    if (!trimmed) return false;
    if (get().project.id === id) {
      // Persist-first (Task 033): the renamed copy goes through the library
      // save — which also flushes every other pending edit of the active
      // project and cancels the debounce timer. Zustand adopts the new
      // name only when durable storage accepted it.
      const renamed = touch({ ...get().project, name: trimmed });
      if (!saveActiveProject(renamed)) return false;
      set({ project: renamed });
      return true;
    }
    flushPendingProjectSave();
    return renameLibraryProject(id, trimmed);
  },
});
