import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useRoomStore } from '../../../store/roomStore';
import type { RoomDimensions } from '../../../types/room';

export const DEFAULT_CAMERA_POSITION: [number, number, number] = [6.5, 5, 6.5];
export const DEFAULT_CAMERA_TARGET: [number, number, number] = [0, 0.6, 0];

/** frames the whole room (any preset) from a consistent high-front angle. */
export function getCameraPositionForRoom(
  dimensions: RoomDimensions,
): [number, number, number] {
  const offset = Math.max(dimensions.width, dimensions.depth) * 1.05 + 3;
  return [offset * 0.72, offset * 0.58, offset * 0.72];
}

export function getCameraTargetForRoom(
  dimensions: RoomDimensions,
): [number, number, number] {
  return [0, Math.min(1, dimensions.height * 0.25), 0];
}

/**
 * Listens to `cameraResetCounter` in the store and resets camera + controls
 * to a position framed for the current room dimensions.
 * Mount inside <Canvas>. Works with drei OrbitControls (makeDefault).
 */
export function useResetCamera(controlsRef: React.RefObject<OrbitControlsImpl>) {
  const camera = useThree((s) => s.camera);
  const counter = useRoomStore((s) => s.cameraResetCounter);
  const dimensions = useRoomStore((s) => s.dimensions);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const position = getCameraPositionForRoom(dimensions);
    const target = getCameraTargetForRoom(dimensions);
    camera.position.set(position[0], position[1], position[2]);
    const controls = controlsRef.current;
    if (controls) {
      controls.target.set(target[0], target[1], target[2]);
      controls.update();
    } else {
      camera.lookAt(target[0], target[1], target[2]);
    }
  }, [counter, camera, controlsRef, dimensions]);
}
