import { memo, useEffect, useMemo } from 'react';
import type { FloorMaterialType, RoomDimensions } from '../../../types/room';
import { useFloorTexture } from '../hooks/useFloorTexture';

interface FloorProps {
  dimensions: RoomDimensions;
  color: string;
  materialType: FloorMaterialType;
  roughness: number;
}

function FloorComponent({ dimensions, color, materialType, roughness }: FloorProps) {
  const { width, depth } = dimensions;
  const texture = useFloorTexture(materialType, color);

  // One texture tile per metre — pattern scale stays constant in world units.
  const repeat = useMemo<[number, number]>(
    () => [Math.max(1, Math.round(width)), Math.max(1, Math.round(depth))],
    [width, depth],
  );

  useEffect(() => {
    if (!texture) return;
    texture.repeat.set(repeat[0], repeat[1]);
    texture.needsUpdate = true;
  }, [texture, repeat]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow name="floor">
      <planeGeometry args={[width, depth]} />
      <meshStandardMaterial
        color={texture ? '#ffffff' : color}
        map={texture ?? undefined}
        roughness={roughness}
        metalness={0}
      />
    </mesh>
  );
}

export const Floor = memo(FloorComponent);
