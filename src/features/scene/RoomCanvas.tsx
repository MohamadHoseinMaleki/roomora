import { Canvas } from '@react-three/fiber';
import { ContactShadows, AdaptiveDpr } from '@react-three/drei';
import { useRef } from 'react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { useRoomStore } from '../../store/roomStore';
import { LIGHTING_PRESETS } from './Lighting';
import { Lighting } from './Lighting';
import { CameraRig } from './CameraRig';
import { ExportCanvas } from './ExportCanvas';
import { RoomGeometry } from '../room/components/RoomGeometry';
import { FurnitureLayer } from '../room/components/FurnitureLayer';

/**
 * The R3F canvas: lighting, camera, room geometry and furniture interaction.
 * Performance: AdaptiveDpr scales resolution while the camera moves,
 * `performance.min` lets R3F shed pixels on weak GPUs, and ContactShadows
 * adds soft contact grounding without a second heavy shadow pass.
 */
export function RoomCanvas() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const lighting = useRoomStore((s) => s.lighting);
  const dimensions = useRoomStore((s) => s.dimensions);
  const preset = LIGHTING_PRESETS[lighting];

  return (
    <Canvas
      shadows="soft"
      dpr={[1, 2]}
      performance={{ min: 0.5 }}
      gl={{
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
      }}
      camera={{ position: [6.5, 5, 6.5], fov: 50, near: 0.1, far: 100 }}
    >
      <color attach="background" args={[preset.background]} />
      {preset.fog && <fog attach="fog" args={[preset.background, 14, 34]} />}

      <Lighting preset={lighting} />

      <CameraRig controlsRef={controlsRef} />
      <RoomGeometry />
      <FurnitureLayer controlsRef={controlsRef} />

      <ContactShadows
        position={[0, 0.001, 0]}
        opacity={0.45}
        scale={Math.max(dimensions.width, dimensions.depth) + 2}
        blur={2.4}
        far={4}
        resolution={1024}
      />

      <ExportCanvas />
      <AdaptiveDpr pixelated />
    </Canvas>
  );
}
