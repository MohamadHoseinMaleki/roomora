import { useCallback } from 'react';
import type { FurnitureType, RoomDimensions } from '../../../types/room';
import { clampPositionToRoom } from '../clampPosition';

export { clampPositionToRoom };

/** Hook wrapper binding the pure room clamp to the current dimensions. */
export function useClampToRoom(dimensions: RoomDimensions) {
  return useCallback(
    (position: [number, number, number], rotationY: number, type: FurnitureType) =>
      clampPositionToRoom(position, rotationY, type, dimensions),
    [dimensions],
  );
}
