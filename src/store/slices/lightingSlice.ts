import type { RoomoraStore } from '@/shared/contracts';
import { touch, type Slice } from './shared';

// ---------------------------------------------------------------------------
// Lighting module (Task 005): active lighting preset id.
// Preset definitions live in src/data/presets.ts (LIGHTING_PRESETS); the
// 3D rig in SceneCanvas consumes the id from the store — unchanged.
// ---------------------------------------------------------------------------

export const createLightingSlice: Slice<Pick<RoomoraStore, 'setLighting'>> = (set) => ({
  setLighting: (id) =>
    set((s) => ({ project: touch({ ...s.project, lighting: id }) })),
});
