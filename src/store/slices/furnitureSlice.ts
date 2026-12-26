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
  return {
    ...item,
    position: [x, Math.max(0, item.position[1]), z],
  };
}

/** Floor height at which a freshly added item spawns, by type. */
function spawnBaseY(type: FurnitureType, roomHeight: number): number {
  if (type === 'chandelier') return roomHeight - 1.05;
  if (type === 'tv') return 0.45;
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
        furniture: s.project.furniture.map((it) =>
          it.id === id ? clampItemInside({ ...it, ...patch }, s.project.dimensions) : it,
        ),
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
    const copy: FurnitureItem = {
      ...src,
      id: uid(),
      position: [src.position[0] + 0.35, src.position[1], src.position[2] + 0.35],
    };
    set((s) => ({
      selectedId: copy.id,
      project: touch({
        ...s.project,
        furniture: [...s.project.furniture, clampItemInside(copy, s.project.dimensions)],
      }),
    }));
  },
});
