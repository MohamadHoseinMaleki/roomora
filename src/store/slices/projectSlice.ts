import type { RoomoraStore } from '@/shared/contracts';
import { makePresetItems } from '@/data/presets';
import { uid } from '@/lib/utils';
import { createDefaultProject, kindDefaultsForPreset } from '../defaults';
import { normalizeProject } from '../validation';
import { clampItemInside } from './furnitureSlice';
import { touch, type Slice } from './shared';

// ---------------------------------------------------------------------------
// Project module (Task 005): name, preset application, load/reset.
// `loadProject` re-normalises defensively (callers like the Project panel
// already validate for user-facing messages; this keeps the store safe for
// any other caller). Whole-project operations clear the selection.
// ---------------------------------------------------------------------------

export const createProjectSlice: Slice<
  Pick<RoomoraStore, 'setName' | 'applyPreset' | 'loadProject' | 'resetProject'>
> = (set) => ({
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
    set({
      selectedId: null,
      project: createDefaultProject(),
    }),
});
