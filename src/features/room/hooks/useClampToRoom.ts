import { useCallback } from 'react';
import type { RoomDimensions } from '../../../types/room';
import { FURNITURE_BY_TYPE } from '../furnitureCatalog';
import type { FurnitureType } from '../../../types/room';

/**
 * Clamps a furniture centre position so its (rotated) footprint stays
 * inside the room. Pure function exported for reuse/testing, plus a hook
 * wrapper bound to current dimensions.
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
  const halfX = ((fw * cos + fd * sin) / 2) + margin;
  const halfZ = ((fw * sin + fd * cos) / 2) + margin;
  const maxX = Math.max(0, dimensions.width / 2 - halfX);
  const maxZ = Math.max(0, dimensions.depth / 2 - halfZ);
  return [
    Math.min(maxX, Math.max(-maxX, position[0])),
    position[1],
    Math.min(maxZ, Math.max(-maxZ, position[2])),
  ];
}

export function useClampToRoom(dimensions: RoomDimensions) {
  return useCallback(
    (position: [number, number, number], rotationY: number, type: FurnitureType) =>
      clampPositionToRoom(position, rotationY, type, dimensions),
    [dimensions],
  );
}
