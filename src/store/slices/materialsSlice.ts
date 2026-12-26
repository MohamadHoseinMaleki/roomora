import type { RoomoraStore } from '@/shared/contracts';
import { touch, type Slice } from './shared';

// ---------------------------------------------------------------------------
// Materials module (Task 005): wall / floor / curtain / bathroom surfaces.
// The bathroom *zone enable + fixture toggles* live here together with its
// surface materials because the BathroomZone is driven by this one config
// (see RoomShell). Catalogue data lives in src/data/materials.ts.
// ---------------------------------------------------------------------------

export const createMaterialsSlice: Slice<
  Pick<RoomoraStore, 'setWall' | 'setFloor' | 'setCurtain' | 'setBathroom'>
> = (set) => ({
  setWall: (patch) =>
    set((s) => ({ project: touch({ ...s.project, wall: { ...s.project.wall, ...patch } }) })),

  setFloor: (patch) =>
    set((s) => ({ project: touch({ ...s.project, floor: { ...s.project.floor, ...patch } }) })),

  setCurtain: (patch) =>
    set((s) => ({
      project: touch({ ...s.project, curtain: { ...s.project.curtain, ...patch } }),
    })),

  setBathroom: (patch) =>
    set((s) => ({
      project: touch({ ...s.project, bathroom: { ...s.project.bathroom, ...patch } }),
    })),
});
