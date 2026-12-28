import type { RoomoraStore } from '@/shared/contracts';
import type {
  FurnitureItem,
  FurnitureType,
  RoomDimensions,
} from '../types';
import { FURNITURE } from '@/data/furniture';
import { clamp, uid } from '@/lib/utils';
import { touch, type Slice } from './shared';

// ---------------------------------------------------------------------------
// Furniture module (Task 005): add / update / remove / duplicate + bounds.
// `clampItemInside` is exported as a pure helper: the room slice (on resize),
// the project slice (on preset/load) and validation all reuse it.
// NOTE: `updateItem` intentionally does NOT refresh `updatedAt` — it fires
// per pointer-move during gizmo/body drags. Persistence still saves via the
// store subscription; only the timestamp stays put (pre-Task-005 behaviour,
// preserved on purpose).
// ---------------------------------------------------------------------------

/**
 * Exact axis-aligned half-extents of a rotated, scaled footprint (+ margin).
 * Shared by the store clamp below and the 3D viewport gizmo/drag clamping,
 * so the bounds rule lives in exactly one place. (The previous diagonal
 * approximation could let corners leave the room at some angles and
 * over-restricted items at others.)
 */
export function rotatedHalfExtents(
  size: [number, number, number],
  scale: number,
  rotationY: number,
): [number, number] {
  const sizeX = size[0] * scale;
  const sizeZ = size[2] * scale;
  const cos = Math.abs(Math.cos(rotationY));
  const sin = Math.abs(Math.sin(rotationY));
  const margin = 0.02;
  return [(sizeX * cos + sizeZ * sin) / 2 + margin, (sizeX * sin + sizeZ * cos) / 2 + margin];
}

/**
 * Effective world height of an item (metres): catalog height × uniform
 * scale × independent height multiplier (TASK038). The vertical bounds
 * rule (TASK040) is expressed in terms of this: an item's base may rise
 * at most to `roomHeight - effectiveHeight`, so its top never pierces
 * the ceiling. Models sit floor-at-y=0 inside the item group, so the
 * top is exactly `position.y + effectiveHeight`.
 */
export function effectiveItemHeight(
  size: [number, number, number],
  scale: number,
  heightScale = 1,
): number {
  return size[1] * scale * heightScale;
}

/**
 * Clamps a base Y so the item stays between floor and ceiling:
 * `0 <= y <= max(0, roomHeight - effectiveHeight)`. When the item is
 * taller than the room the range collapses to the floor (0), matching
 * the degenerate tiny-room behaviour of `clampXZInsideRoom`.
 */
export function clampYInsideRoom(
  y: number,
  size: [number, number, number],
  scale: number,
  heightScale: number,
  dims: RoomDimensions,
): number {
  const maxY = Math.max(0, dims.height - effectiveItemHeight(size, scale, heightScale));
  return clamp(y, 0, maxY);
}

/** Clamps an XZ centre so the rotated footprint stays fully inside the room. */
export function clampXZInsideRoom(
  x: number,
  z: number,
  size: [number, number, number],
  scale: number,
  rotationY: number,
  dims: RoomDimensions,
): [number, number] {
  const [hx, hz] = rotatedHalfExtents(size, scale, rotationY);
  const maxX = Math.max(0, dims.width / 2 - hx);
  const maxZ = Math.max(0, dims.depth / 2 - hz);
  return [clamp(x, -maxX, maxX), clamp(z, -maxZ, maxZ)];
}

export function clampItemInside(item: FurnitureItem, dims: RoomDimensions): FurnitureItem {
  const def = FURNITURE[item.type];
  if (!def) return item;
  const [x, z] = clampXZInsideRoom(item.position[0], item.position[2], def.size, item.scale, item.rotationY, dims);
  // TASK040: vertical bounds — the base stays on/above the floor and the
  // item top (base + effective height, incl. scale & heightScale) stays
  // at/below the ceiling. Applies uniformly to add/update/duplicate,
  // room resize, presets and project load (all funnel through here).
  const y = clampYInsideRoom(item.position[1], def.size, item.scale, item.heightScale ?? 1, dims);
  return {
    ...item,
    position: [x, y, z],
  };
}

/** Floor height at which a freshly added item spawns, by type. */
function spawnBaseY(type: FurnitureType, roomHeight: number): number {
  if (type === 'chandelier') return roomHeight - 1.05;
  // TASK040: a fresh TV rests on top of the TV stand (0.62 m) instead of
  // the old 0.45 m offset that sank it into the stand. Derived from the
  // catalog so the two can never drift apart again.
  if (type === 'tv') return FURNITURE.tvStand.size[1];
  if (type === 'mirror') return 1.0;
  return 0;
}

export const createFurnitureSlice: Slice<
  Pick<RoomoraStore, 'addFurniture' | 'updateItem' | 'removeItem' | 'duplicateItem'>
> = (set, get) => ({
  addFurniture: (type) => {
    const { dimensions } = get().project;
    const count = get().project.furniture.length;
    // Spiral-ish placement near room centre so new items never stack exactly.
    const angle = count * 0.9;
    const radius = 0.35 * (1 + (count % 5));
    const item: FurnitureItem = {
      id: uid(),
      type,
      position: [
        clamp(Math.cos(angle) * radius, -dimensions.width / 2 + 0.5, dimensions.width / 2 - 0.5),
        spawnBaseY(type, dimensions.height),
        clamp(Math.sin(angle) * radius + 0.3, -dimensions.depth / 2 + 0.5, dimensions.depth / 2 - 0.5),
      ],
      rotationY: 0,
      scale: 1,
    };
    set((s) => ({
      selectedId: item.id,
      project: touch({
        ...s.project,
        furniture: [...s.project.furniture, clampItemInside(item, dimensions)],
      }),
    }));
  },

  updateItem: (id, patch) =>
    set((s) => ({
      project: {
        ...s.project,
        furniture: s.project.furniture.map((it) => {
          if (it.id !== id) return it;
          const merged = { ...it, ...patch };
          // TASK038: height multiplier is clamped like scale (0.5–1.9) no
          // matter which caller wrote it; undefined means 1 downstream.
          if (typeof merged.heightScale === 'number' && Number.isFinite(merged.heightScale)) {
            merged.heightScale = clamp(merged.heightScale, 0.5, 1.9);
          }
          return clampItemInside(merged, s.project.dimensions);
        }),
      },
    })),

  removeItem: (id) =>
    set((s) => ({
      selectedId: s.selectedId === id ? null : s.selectedId,
      project: touch({
        ...s.project,
        furniture: s.project.furniture.filter((it) => it.id !== id),
      }),
    })),

  duplicateItem: (id) => {
    const src = get().project.furniture.find((it) => it.id === id);
    if (!src) return;
    const dims = get().project.dimensions;
    // TASK037 (C): shared placement for BOTH duplicate paths (Inspector +
    // 3D toolbar). The historical (+0.35, +0.35) offset clamps back onto
    // the source at room corners; try offsets inward-first (preserving
    // the classic diagonal first), then wider steps, and take the first
    // whose clamped centre actually differs from the source. When no
    // legal distinct cell exists (tiny room / oversized item) the clamped
    // (+0.35, +0.35) copy is kept, as before.
    const dirX = src.position[0] > 0 ? -1 : 1;
    const dirZ = src.position[2] > 0 ? -1 : 1;
    const offsets: [number, number][] = [
      [0.35, 0.35],
      [dirX * 0.35, dirZ * 0.35],
      [dirX * 0.35, 0],
      [0, dirZ * 0.35],
      [-dirX * 0.35, dirZ * 0.35],
      [dirX * 0.35, -dirZ * 0.35],
      [dirX * 0.7, dirZ * 0.7],
      [dirX * 0.7, 0],
      [0, dirZ * 0.7],
      [dirX * 1.05, dirZ * 1.05],
    ];
    const placed = (dx: number, dz: number): FurnitureItem =>
      clampItemInside(
        {
          ...src,
          id: uid(),
          position: [src.position[0] + dx, src.position[1], src.position[2] + dz],
        },
        dims,
      );
    let copy = placed(0.35, 0.35);
    for (const [dx, dz] of offsets) {
      const candidate = placed(dx, dz);
      if (
        Math.abs(candidate.position[0] - src.position[0]) > 0.01 ||
        Math.abs(candidate.position[2] - src.position[2]) > 0.01
      ) {
        copy = candidate;
        break;
      }
    }
    set((s) => ({
      selectedId: copy.id,
      project: touch({
        ...s.project,
        furniture: [...s.project.furniture, copy],
      }),
    }));
  },
});
