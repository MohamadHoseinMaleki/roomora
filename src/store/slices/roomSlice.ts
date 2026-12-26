import type { RoomoraStore } from '@/shared/contracts';
import type { RoomDimensions } from '../types';
import { clamp } from '@/lib/utils';
import { touch, type Slice } from './shared';
import { clampItemInside } from './furnitureSlice';

// ---------------------------------------------------------------------------
// Room module (Task 005): room kind + dimensions.
// Owns DIM_LIMITS; re-exported from the composition root for compatibility
// (RoomPanel imports DIM_LIMITS from '@/store/useRoomoraStore').
// ---------------------------------------------------------------------------

export const DIM_LIMITS = {
  width: [2.5, 9] as const,
  depth: [2.5, 9] as const,
  height: [2.4, 4] as const,
};

/** Clamp a dimension patch against DIM_LIMITS, falling back to current. */
export function clampDimensions(
  current: RoomDimensions,
  patch: Partial<RoomDimensions>,
): RoomDimensions {
  return {
    width: clamp(patch.width ?? current.width, DIM_LIMITS.width[0], DIM_LIMITS.width[1]),
    depth: clamp(patch.depth ?? current.depth, DIM_LIMITS.depth[0], DIM_LIMITS.depth[1]),
    height: clamp(patch.height ?? current.height, DIM_LIMITS.height[0], DIM_LIMITS.height[1]),
  };
}

export const createRoomSlice: Slice<Pick<RoomoraStore, 'setKind' | 'setDimensions'>> =
  (set) => ({
    setKind: (kind) =>
      set((s) => ({
        project: touch({
          ...s.project,
          kind,
          bathroom:
            kind === 'bathroom'
              ? { ...s.project.bathroom, enabled: true }
              : s.project.bathroom,
        }),
      })),

    setDimensions: (patch) =>
      set((s) => {
        const dimensions = clampDimensions(s.project.dimensions, patch);
        return {
          project: touch({
            ...s.project,
            dimensions,
            // Shrinking the room pulls furniture back inside automatically.
            furniture: s.project.furniture.map((it) => clampItemInside(it, dimensions)),
          }),
        };
      }),
  });
