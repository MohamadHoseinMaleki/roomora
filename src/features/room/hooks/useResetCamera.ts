import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useRoomStore } from '../../../store/roomStore';

export const DEFAULT_CAMERA_POSITION: [number, number, number] = [6.5, 5, 6.5];
export const DEFAULT_CAMERA_TARGET: [number, number, number] = [0, 0.6, 0];

/**
 * Listens to `cameraResetCounter` in the store and resets camera + controls.
 * Mount inside <Canvas>. Works with drei OrbitControls (makeDefault).
 */
export function useResetCamera(controlsRef: React.RefObject<OrbitControlsImpl>) {
  const camera = useThree((s) => s.camera);
  const counter = useRoomStore((s) => s.cameraResetCounter);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    camera.position.set(...DEFAULT_CAMERA_POSITION);
    const controls = controlsRef.current;
    if (controls) {
      controls.target.set(...DEFAULT_CAMERA_TARGET);
      controls.update();
    } else {
      camera.lookAt(...DEFAULT_CAMERA_TARGET);
    }
  }, [counter, camera, controlsRef]);
}
