import type { FurnitureType, RoomDimensions } from '../../types/room';
import { FURNITURE_BY_TYPE } from './furnitureCatalog';

/**
 * Clamps a furniture centre position so its (rotated) footprint stays
 * inside the room interior. Pure function shared by the store, the
 * interaction layer and the engine adapter so every entry point enforces
 * the same bounds.
 */
export function clampPositionToRoom(
  position: [number, number, number],
  rotationY: number,
  type: FurnitureType,
  dimensions: RoomDimensions,
  margin = 0.05,
): [number, number, number] {
  const { width: fw, depth: fd } = FURNITURE_BY_TYPE[type].footprint;
  const cos = Math.abs(Math.cos(rotationY));
  const sin = Math.abs(Math.sin(rotationY));
  const halfX = (fw * cos + fd * sin) / 2 + margin;
  const halfZ = (fw * sin + fd * cos) / 2 + margin;
  const maxX = Math.max(0, dimensions.width / 2 - halfX);
  const maxZ = Math.max(0, dimensions.depth / 2 - halfZ);
  const finite = (v: number, fallback: number) => (Number.isFinite(v) ? v : fallback);
  return [
    Math.min(maxX, Math.max(-maxX, finite(position[0], 0))),
    Math.max(0, finite(position[1], 0)),
    Math.min(maxZ, Math.max(-maxZ, finite(position[2], 0))),
  ];
}
