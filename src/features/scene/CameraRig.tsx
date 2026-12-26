import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useRoomStore } from '../../store/roomStore';
import {
  DEFAULT_CAMERA_POSITION,
  DEFAULT_CAMERA_TARGET,
  useResetCamera,
} from '../room/hooks/useResetCamera';

interface CameraRigProps {
  controlsRef: React.RefObject<OrbitControlsImpl>;
}

/**
 * Orbit + zoom + rotate + pan controls with damping. `maxDistance` grows
 * with the room diagonal so larger presets can still be framed.
 */
export function CameraRig({ controlsRef }: CameraRigProps) {
  useResetCamera(controlsRef);
  const dimensions = useRoomStore((s) => s.dimensions);
  const maxDistance = Math.max(
    20,
    Math.hypot(dimensions.width, dimensions.depth) * 2.5,
  );

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan
      enableZoom
      enableRotate
      minDistance={1.5}
      maxDistance={maxDistance}
      maxPolarAngle={Math.PI / 2.05}
      target={DEFAULT_CAMERA_TARGET}
      dampingFactor={0.08}
      enableDamping
    />
  );
}

export { DEFAULT_CAMERA_POSITION, DEFAULT_CAMERA_TARGET };
