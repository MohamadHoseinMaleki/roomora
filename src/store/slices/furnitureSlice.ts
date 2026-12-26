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

export function clampItemInside(item: FurnitureItem, dims: RoomDimensions): FurnitureItem {
  const def = FURNITURE[item.type];
  if (!def) return item;
  const hx = (def.size[0] * item.scale) / 2;
  const hz = (def.size[2] * item.scale) / 2;
  // Rotation-aware margin: use diagonal half-extent for simplicity/safety.
  const m = Math.max(hx, hz) * 0.85;
  return {
    ...item,
    position: [
      clamp(item.position[0], -dims.width / 2 + m, dims.width / 2 - m),
      Math.max(0, item.position[1]),
      clamp(item.position[2], -dims.depth / 2 + m, dims.depth / 2 - m),
    ],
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
