import { useMemo } from 'react';
import * as THREE from 'three';
import type { RoomDimensions, RoomMaterials } from '../../../types/room';

interface WallsProps {
  dimensions: RoomDimensions;
  materials: RoomMaterials;
}

const WALL_THICKNESS = 0.1;
/** Doorway opening placed on the back wall (z = -depth/2). */
const DOOR_WIDTH = 0.95;
const DOOR_HEIGHT = 2.05;

interface WallSpec {
  position: [number, number, number];
  size: [number, number, number];
}

export function Walls({ dimensions, materials }: WallsProps) {
  const { width, depth, height } = dimensions;

  const walls = useMemo<WallSpec[]>(() => {
    const t = WALL_THICKNESS;
    const hw = width / 2;
    const hd = depth / 2;

    // Back wall (z = -hd) split to leave a doorway gap.
    const backSegments: WallSpec[] = (() => {
      const wallSpan = width;
      const gap = Math.min(DOOR_WIDTH, wallSpan - 0.4);
      const side = (wallSpan - gap) / 2;
      const cy = DOOR_HEIGHT + (height - DOOR_HEIGHT) / 2;
      const topH = height - DOOR_HEIGHT;
      const specs: WallSpec[] = [];
      if (side > 0.01) {
        specs.push({ position: [-hw + side / 2, cy, -hd], size: [side, topH, t] });
        specs.push({ position: [hw - side / 2, cy, -hd], size: [side, topH, t] });
      }
      if (topH > 0.01) {
        specs.push({ position: [0, height - topH / 2, -hd], size: [gap, topH, t] });
      }
      return specs;
    })();

    const front: WallSpec = { position: [0, height / 2, hd], size: [width, height, t] };
    const left: WallSpec = { position: [-hw, height / 2, 0], size: [t, height, depth] };
    const right: WallSpec = { position: [hw, height / 2, 0], size: [t, height, depth] };

    return [...backSegments, front, left, right];
  }, [width, depth, height]);

  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: materials.wallColor,
        roughness: materials.wallRoughness,
        metalness: 0,
      }),
    [materials.wallColor, materials.wallRoughness],
  );

  return (
    <group name="walls">
      {walls.map((w, i) => (
        <mesh key={i} position={w.position} castShadow receiveShadow material={material} name={`wall-${i}`}>
          <boxGeometry args={w.size} />
        </mesh>
      ))}
    </group>
  );
}
