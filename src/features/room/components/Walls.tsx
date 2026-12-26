import { memo, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type {
  RoomDimensions,
  WallId,
  WallMaterialType,
  WallVisibilityMode,
} from '../../../types/room';
import { useWallTexture } from '../hooks/useWallTexture';

interface WallsProps {
  dimensions: RoomDimensions;
  color: string;
  materialType: WallMaterialType;
  roughness: number;
  visibility: WallVisibilityMode;
}

const WALL_THICKNESS = 0.1;
/** Doorway opening placed on the back wall (z = -depth/2). */
const DOOR_WIDTH = 0.95;
const DOOR_HEIGHT = 2.05;

interface WallSpec {
  id: WallId;
  name: string;
  position: [number, number, number];
  size: [number, number, number];
}

/** Which walls are rendered for each visibility mode (see types/room.ts). */
const VISIBLE_BY_MODE: Record<WallVisibilityMode, WallId[]> = {
  all: ['back', 'front', 'left', 'right'],
  open: ['back', 'left'],
  none: [],
};

function WallsComponent({ dimensions, color, materialType, roughness, visibility }: WallsProps) {
  const { width, depth, height } = dimensions;
  const texture = useWallTexture(materialType, color);

  const walls = useMemo<WallSpec[]>(() => {
    const t = WALL_THICKNESS;
    const hw = width / 2;
    const hd = depth / 2;
    const spanX = width + 2 * t; // back/front walls cover the side-wall thickness at corners
    const cy = height / 2;

    // Wall centres sit OUTSIDE the floor rectangle so the inside faces align
    // exactly with the floor edges — the clear interior is width × depth.
    const backZ = -(hd + t / 2);
    const frontZ = hd + t / 2;
    const leftX = -(hw + t / 2);
    const rightX = hw + t / 2;

    // Back wall (with a centred doorway): two full-height side segments
    // plus a lintel above the opening.
    const gap = Math.min(DOOR_WIDTH, Math.max(0.2, width - 0.4));
    const sideW = (spanX - gap) / 2;
    const doorH = Math.min(DOOR_HEIGHT, Math.max(0.5, height - 0.2));
    const lintelH = Math.max(0, height - doorH);

    const backSegments: WallSpec[] = [
      {
        id: 'back',
        name: 'wall-back-left',
        position: [-hw - t + sideW / 2, cy, backZ],
        size: [sideW, height, t],
      },
      {
        id: 'back',
        name: 'wall-back-right',
        position: [hw + t - sideW / 2, cy, backZ],
        size: [sideW, height, t],
      },
    ];
    if (lintelH > 0.01) {
      backSegments.push({
        id: 'back',
        name: 'wall-back-lintel',
        position: [0, doorH + lintelH / 2, backZ],
        size: [gap, lintelH, t],
      });
    }

    const front: WallSpec = {
      id: 'front',
      name: 'wall-front',
      position: [0, cy, frontZ],
      size: [spanX, height, t],
    };
    const left: WallSpec = {
      id: 'left',
      name: 'wall-left',
      position: [leftX, cy, 0],
      size: [t, height, depth],
    };
    const right: WallSpec = {
      id: 'right',
      name: 'wall-right',
      position: [rightX, cy, 0],
      size: [t, height, depth],
    };

    const visible = new Set(VISIBLE_BY_MODE[visibility]);
    return [front, left, right, ...backSegments].filter((w) => visible.has(w.id));
  }, [width, depth, height, visibility]);

  // One shared material for all wall segments; disposed when it changes/unmounts.
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: texture ? '#ffffff' : color,
        map: texture ?? undefined,
        roughness,
        metalness: 0,
      }),
    [texture, color, roughness],
  );

  useEffect(() => () => material.dispose(), [material]);

  // Keep the procedural pattern at a roughly constant real-world scale.
  useEffect(() => {
    if (!texture) return;
    texture.repeat.set(
      Math.max(1, Math.max(width, height) / 2),
      Math.max(1, height / 1.5),
    );
    texture.needsUpdate = true;
  }, [texture, width, height]);

  if (walls.length === 0) return null;

  return (
    <group name="walls">
      {walls.map((w) => (
        <mesh
          key={w.name}
          name={w.name}
          position={w.position}
          castShadow
          receiveShadow
          material={material}
        >
          <boxGeometry args={w.size} />
        </mesh>
      ))}
    </group>
  );
}

export const Walls = memo(WallsComponent);
