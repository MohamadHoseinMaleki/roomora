import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { getLightingPreset } from '../../data/lighting';
import { useRoomStore } from '../../store/useRoomStore';

export function LightingRig() {
  const lighting = useRoomStore((s) => s.room.lighting);
  const width = useRoomStore((s) => s.room.width);
  const depth = useRoomStore((s) => s.room.depth);
  const preset = getLightingPreset(lighting);
  const gl = useThree((s) => s.gl);

  useEffect(() => {
    gl.toneMappingExposure = preset.exposure;
  }, [gl, preset.exposure]);

  const extent = Math.max(width, depth) * 0.9 + 2;

  return (
    <>
      <ambientLight intensity={preset.ambientIntensity} color={preset.ambientColor} />
      <hemisphereLight args={[preset.ambientColor, '#8a6f55', 0.35]} />
      <directionalLight
        position={preset.sunPosition}
        intensity={preset.sunIntensity}
        color={preset.sunColor}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-extent}
        shadow-camera-right={extent}
        shadow-camera-top={extent}
        shadow-camera-bottom={-extent}
        shadow-camera-near={0.5}
        shadow-camera-far={30}
        shadow-bias={-0.0004}
      />
    </>
  );
}
