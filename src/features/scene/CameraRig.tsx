import { useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { DEFAULT_CAMERA_POSITION, DEFAULT_CAMERA_TARGET, useResetCamera } from '../room/hooks/useResetCamera';

interface CameraRigProps {
  controlsRef: React.RefObject<OrbitControlsImpl>;
}

/**
 * Orbit + zoom + rotate + pan controls. Default position exposed so the
 * "reset camera" action (useResetCamera) can restore it.
 */
export function CameraRig({ controlsRef }: CameraRigProps) {
  useResetCamera(controlsRef);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan
      enableZoom
      enableRotate
      minDistance={1.5}
      maxDistance={20}
      maxPolarAngle={Math.PI / 2.05}
      target={DEFAULT_CAMERA_TARGET}
      dampingFactor={0.08}
      enableDamping
    />
  );
}

export { DEFAULT_CAMERA_POSITION, DEFAULT_CAMERA_TARGET };
