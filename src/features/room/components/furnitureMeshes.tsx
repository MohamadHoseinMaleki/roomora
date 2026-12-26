import { memo } from 'react';
import type { FurnitureType } from '../../../types/room';

/**
 * Temporary primitive geometry per furniture type (local space, base at y=0,
 * centred on X/Z). When GLB assets are integrated, replace the returned group
 * with <primitive object={gltf.scene} />; the FurnitureItem wrapper stays.
 */

function darken(hex: string, factor = 0.62): string {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return '#888888';
  const value = parseInt(match[1], 16);
  const channel = (shift: number) =>
    Math.max(0, Math.min(255, Math.round(((value >> shift) & 0xff) * factor)));
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(channel(16))}${toHex(channel(8))}${toHex(channel(0))}`;
}

function FurnitureMeshComponent({ type, color }: { type: FurnitureType; color: string }) {
  const accent = darken(color);
  switch (type) {
    case 'sofa':
      return (
        <group>
          <mesh castShadow position={[0, 0.3, 0]}>
            <boxGeometry args={[2.0, 0.35, 0.9]} />
            <meshStandardMaterial color={color} roughness={0.8} />
          </mesh>
          <mesh castShadow position={[0, 0.6, -0.35]}>
            <boxGeometry args={[2.0, 0.5, 0.2]} />
            <meshStandardMaterial color={color} roughness={0.8} />
          </mesh>
          <mesh castShadow position={[-0.9, 0.45, 0]}>
            <boxGeometry args={[0.2, 0.3, 0.9]} />
            <meshStandardMaterial color={color} roughness={0.8} />
          </mesh>
          <mesh castShadow position={[0.9, 0.45, 0]}>
            <boxGeometry args={[0.2, 0.3, 0.9]} />
            <meshStandardMaterial color={color} roughness={0.8} />
          </mesh>
          <mesh castShadow position={[0, 0.12, 0]}><boxGeometry args={[1.9, 0.24, 0.85]} /><meshStandardMaterial color={accent} roughness={0.9} /></mesh>
        </group>
      );
    case 'armchair':
      return (
        <group>
          <mesh castShadow position={[0, 0.3, 0]}><boxGeometry args={[0.85, 0.35, 0.85]} /><meshStandardMaterial color={color} roughness={0.8} /></mesh>
          <mesh castShadow position={[0, 0.6, -0.33]}><boxGeometry args={[0.85, 0.5, 0.2]} /><meshStandardMaterial color={color} roughness={0.8} /></mesh>
          <mesh castShadow position={[0, 0.12, 0]}><boxGeometry args={[0.78, 0.24, 0.78]} /><meshStandardMaterial color={accent} roughness={0.9} /></mesh>
        </group>
      );
    case 'coffeeTable':
      return (
        <group>
          <mesh castShadow position={[0, 0.42, 0]}><boxGeometry args={[1.1, 0.08, 0.6]} /><meshStandardMaterial color={color} roughness={0.5} /></mesh>
          {[[-0.48, -0.24], [0.48, -0.24], [-0.48, 0.24], [0.48, 0.24]].map(([x, z], i) => (
            <mesh key={i} castShadow position={[x, 0.2, z]}><boxGeometry args={[0.08, 0.4, 0.08]} /><meshStandardMaterial color={accent} roughness={0.7} /></mesh>
          ))}
        </group>
      );
    case 'diningTable':
      return (
        <group>
          <mesh castShadow position={[0, 0.72, 0]}><boxGeometry args={[1.6, 0.08, 0.9]} /><meshStandardMaterial color={color} roughness={0.5} /></mesh>
          {[[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]].map(([x, z], i) => (
            <mesh key={i} castShadow position={[x, 0.36, z]}><cylinderGeometry args={[0.05, 0.05, 0.72, 12]} /><meshStandardMaterial color={accent} roughness={0.6} /></mesh>
          ))}
        </group>
      );
    case 'bed':
      return (
        <group>
          <mesh castShadow position={[0, 0.2, 0]}><boxGeometry args={[1.6, 0.3, 2.1]} /><meshStandardMaterial color={accent} roughness={0.8} /></mesh>
          <mesh castShadow position={[0, 0.45, 0.15]}><boxGeometry args={[1.5, 0.25, 1.9]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
          <mesh castShadow position={[0, 0.62, -0.75]}><boxGeometry args={[1.4, 0.18, 0.5]} /><meshStandardMaterial color={'#ffffff'} roughness={0.95} /></mesh>
        </group>
      );
    case 'bookshelf':
      return (
        <group>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} castShadow position={[0, 0.45 + i * 0.45, 0]}><boxGeometry args={[1.0, 0.05, 0.35]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>
          ))}
          <mesh castShadow position={[-0.48, 0.95, 0]}><boxGeometry args={[0.05, 1.9, 0.35]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>
          <mesh castShadow position={[0.48, 0.95, 0]}><boxGeometry args={[0.05, 1.9, 0.35]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>
          <mesh castShadow position={[0, 0.95, -0.16]}><boxGeometry args={[1.0, 1.9, 0.04]} /><meshStandardMaterial color={accent} roughness={0.7} /></mesh>
        </group>
      );
    case 'tvStand':
      return (
        <group>
          <mesh castShadow position={[0, 0.25, 0]}><boxGeometry args={[1.8, 0.45, 0.45]} /><meshStandardMaterial color={color} roughness={0.6} /></mesh>
          <mesh position={[0, 1.2, 0]}><boxGeometry args={[1.2, 0.7, 0.05]} /><meshStandardMaterial color={'#111111'} roughness={0.3} /></mesh>
        </group>
      );
    case 'plant':
      return (
        <group>
          <mesh castShadow position={[0, 0.2, 0]}><cylinderGeometry args={[0.18, 0.22, 0.4, 16]} /><meshStandardMaterial color={'#9c6b4a'} roughness={0.8} /></mesh>
          <mesh castShadow position={[0, 0.8, 0]}><sphereGeometry args={[0.4, 16, 16]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
          <mesh castShadow position={[0.15, 1.0, 0.1]}><sphereGeometry args={[0.28, 16, 16]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
        </group>
      );
    case 'floorLamp':
      return (
        <group>
          <mesh castShadow position={[0, 0.05, 0]}><cylinderGeometry args={[0.2, 0.2, 0.1, 20]} /><meshStandardMaterial color={accent} roughness={0.6} /></mesh>
          <mesh castShadow position={[0, 0.8, 0]}><cylinderGeometry args={[0.03, 0.03, 1.5, 12]} /><meshStandardMaterial color={accent} roughness={0.5} /></mesh>
          <mesh castShadow position={[0, 1.55, 0]}><cylinderGeometry args={[0.22, 0.28, 0.3, 20]} /><meshStandardMaterial color={color} roughness={0.7} emissive={color} emissiveIntensity={0.4} /></mesh>
        </group>
      );
    case 'rug':
      return (
        <mesh receiveShadow position={[0, 0.015, 0]}><boxGeometry args={[2.4, 0.03, 1.7]} /><meshStandardMaterial color={color} roughness={1} /></mesh>
      );
    case 'chair':
      return (
        <group>
          <mesh castShadow position={[0, 0.45, 0]}><boxGeometry args={[0.5, 0.08, 0.5]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>
          <mesh castShadow position={[0, 0.7, -0.21]}><boxGeometry args={[0.5, 0.5, 0.06]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>
          {[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z], i) => (
            <mesh key={i} castShadow position={[x, 0.22, z]}><boxGeometry args={[0.06, 0.45, 0.06]} /><meshStandardMaterial color={accent} roughness={0.7} /></mesh>
          ))}
        </group>
      );
    case 'desk':
      return (
        <group>
          <mesh castShadow position={[0, 0.72, 0]}><boxGeometry args={[1.4, 0.06, 0.7]} /><meshStandardMaterial color={color} roughness={0.5} /></mesh>
          {[[-0.65, -0.3], [0.65, -0.3], [-0.65, 0.3], [0.65, 0.3]].map(([x, z], i) => (
            <mesh key={i} castShadow position={[x, 0.36, z]}><boxGeometry args={[0.06, 0.72, 0.06]} /><meshStandardMaterial color={accent} roughness={0.7} /></mesh>
          ))}
        </group>
      );
    default:
      return (
        <mesh castShadow position={[0, 0.3, 0]}><boxGeometry args={[0.5, 0.5, 0.5]} /><meshStandardMaterial color={color} /></mesh>
      );
  }
}

/** Memoised: re-renders only when this item's type/colour actually changes. */
export const FurnitureMesh = memo(FurnitureMeshComponent);
