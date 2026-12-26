import { useMemo } from 'react';
import * as THREE from 'three';
import type { LightingPresetId } from '../../types/room';

export interface LightingConfig {
  ambientIntensity: number;
  ambientColor: string;
  sunIntensity: number;
  sunColor: string;
  sunPosition: [number, number, number];
  background: string;
  fog: boolean;
}

export const LIGHTING_PRESETS: Record<LightingPresetId, LightingConfig> = {
  day: {
    ambientIntensity: 0.75,
    ambientColor: '#ffffff',
    sunIntensity: 1.4,
    sunColor: '#fff6e8',
    sunPosition: [5, 9, 4],
    background: '#dfe7ee',
    fog: false,
  },
  sunset: {
    ambientIntensity: 0.5,
    ambientColor: '#ffd9a8',
    sunIntensity: 1.1,
    sunColor: '#ff9d57',
    sunPosition: [-6, 4, 5],
    background: '#2b2433',
    fog: false,
  },
  night: {
    ambientIntensity: 0.22,
    ambientColor: '#3a4a66',
    sunIntensity: 0.35,
    sunColor: '#9db4ff',
    sunPosition: [2, 7, -4],
    background: '#0e1422',
    fog: true,
  },
};

interface LightingProps {
  preset: LightingPresetId;
}

export function Lighting({ preset }: LightingProps) {
  const cfg = LIGHTING_PRESETS[preset];
  const sunPos = useMemo(() => new THREE.Vector3(...cfg.sunPosition), [cfg.sunPosition]);

  return (
    <>
      <ambientLight intensity={cfg.ambientIntensity} color={cfg.ambientColor} />
      <hemisphereLight intensity={0.4} color={'#ffffff'} groundColor={'#8a7c6a'} />
      <directionalLight
        position={sunPos}
        intensity={cfg.sunIntensity}
        color={cfg.sunColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-camera-near={0.5}
        shadow-camera-far={40}
        shadow-bias={-0.0005}
      />
    </>
  );
}
