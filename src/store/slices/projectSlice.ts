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
} from '../persistence/projectLibrary';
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

  loadProject: (project) =>
    set(() => {
      const result = normalizeProject(project, createDefaultProject());
      const base = result.ok ? result.project : createDefaultProject();
      return { selectedId: null, project: touch(base) };
    }),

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
    const target = openLibraryProject(id);
    if (!target) return;
    set({ selectedId: null, project: activeCopy(target) });
  },

  createProject: () => {
    const created = createLibraryProject();
    set({ selectedId: null, project: activeCopy(created) });
  },

  duplicateProject: (id) => duplicateLibraryProject(id) !== null,

  deleteProject: (id) => {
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
      get().setName(trimmed);
      return true;
    }
    return renameLibraryProject(id, trimmed);
  },
});
