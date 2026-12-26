import { memo } from 'react';
import type { RoomDimensions } from '../../../types/room';

interface CeilingProps {
  dimensions: RoomDimensions;
  color: string;
  visible: boolean;
}

function CeilingComponent({ dimensions, color, visible }: CeilingProps) {
  if (!visible) return null;
  const { width, depth, height } = dimensions;
  return (
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, height, 0]} receiveShadow name="ceiling">
      <planeGeometry args={[width, depth]} />
      <meshStandardMaterial color={color} roughness={1} metalness={0} side={2} />
    </mesh>
  );
}

export const Ceiling = memo(CeilingComponent);
