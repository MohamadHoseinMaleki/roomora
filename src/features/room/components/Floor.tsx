import { useMemo } from 'react';
import * as THREE from 'three';
import type { RoomDimensions, RoomMaterials } from '../../../types/room';
import { useFloorTexture } from '../hooks/useFloorTexture';

interface FloorProps {
  dimensions: RoomDimensions;
  materials: RoomMaterials;
}

export function Floor({ dimensions, materials }: FloorProps) {
  const { width, depth } = dimensions;
  const texture = useFloorTexture(materials.floorMaterial, materials.floorColor);

  const tileRepeat = useMemo<[number, number]>(
    () => [Math.max(1, Math.round(width)), Math.max(1, Math.round(depth))],
    [width, depth],
  );

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
      receiveShadow
      name="floor"
    >
      <planeGeometry args={[width, depth]} />
      <meshStandardMaterial
        color={materials.floorColor}
        map={texture}
        roughness={materials.floorRoughness}
        metalness={0}
        onUpdate={(self: THREE.MeshStandardMaterial) => {
          if (self.map) {
            self.map.repeat.set(tileRepeat[0], tileRepeat[1]);
            self.map.needsUpdate = true;
          }
        }}
      />
    </mesh>
  );
}
