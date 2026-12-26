import type { RoomDimensions, RoomMaterials } from '../../../types/room';

interface CeilingProps {
  dimensions: RoomDimensions;
  materials: RoomMaterials;
  visible: boolean;
}

export function Ceiling({ dimensions, materials, visible }: CeilingProps) {
  if (!visible) return null;
  const { width, depth, height } = dimensions;
  return (
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, height, 0]} receiveShadow name="ceiling">
      <planeGeometry args={[width, depth]} />
      <meshStandardMaterial color={materials.ceilingColor} roughness={1} metalness={0} side={2} />
    </mesh>
  );
}
