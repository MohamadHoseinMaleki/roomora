import { Component, Suspense, useEffect, useMemo } from 'react';
import type { ReactNode } from 'react';
import * as THREE from 'three';
import type { ThreeEvent } from '@react-three/fiber';
import { Edges, useGLTF } from '@react-three/drei';
import type { FurnitureInstance } from '../../types';
import { getCatalogItem } from '../../data/catalog';
import { getAssetEntry, type AssetCatalogEntry } from '../../data/assetCatalog';
import { createPatternTexture, shadeHex } from '../../lib/textures';
import { dragState } from '../../lib/dragState';
import { useRoomStore } from '../../store/useRoomStore';

type Vec3 = [number, number, number];

interface BoxProps {
  position?: Vec3;
  size: Vec3;
  color: string;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  castShadow?: boolean;
}

function Box({
  position = [0, 0, 0],
  size,
  color,
  roughness = 0.85,
  metalness = 0,
  emissive,
  emissiveIntensity = 0,
  transparent = false,
  opacity = 1,
  castShadow = true,
}: BoxProps) {
  return (
    <mesh position={position} castShadow={castShadow} receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={color}
        roughness={roughness}
        metalness={metalness}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        transparent={transparent}
        opacity={opacity}
        depthWrite={!transparent}
      />
    </mesh>
  );
}

interface CylProps {
  position?: Vec3;
  args: [number, number, number, number?];
  color: string;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  rotation?: Vec3;
  scale?: Vec3;
  transparent?: boolean;
  opacity?: number;
}

function Cyl({
  position = [0, 0, 0],
  args,
  color,
  roughness = 0.8,
  metalness = 0,
  emissive,
  emissiveIntensity = 0,
  rotation,
  scale,
  transparent = false,
  opacity = 1,
}: CylProps) {
  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow receiveShadow>
      <cylinderGeometry args={args} />
      <meshStandardMaterial
        color={color}
        roughness={roughness}
        metalness={metalness}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        transparent={transparent}
        opacity={opacity}
        depthWrite={!transparent}
      />
    </mesh>
  );
}

const DARK_WOOD = '#5d3d28';
const CERAMIC = '#f2f4f3';

function SofaModel({ color }: { color: string }) {
  const light = shadeHex(color, 10);
  const dark = shadeHex(color, -12);
  return (
    <group>
      <Box position={[0, 0.42, 0]} size={[2.2, 0.42, 0.95]} color={color} roughness={0.95} />
      <Box position={[0, 0.82, -0.37]} size={[2.2, 0.72, 0.22]} color={color} roughness={0.95} />
      <Box position={[-1.0, 0.68, 0]} size={[0.2, 0.55, 0.95]} color={dark} roughness={0.95} />
      <Box position={[1.0, 0.68, 0]} size={[0.2, 0.55, 0.95]} color={dark} roughness={0.95} />
      <Box position={[-0.48, 0.66, 0.07]} size={[0.85, 0.16, 0.68]} color={light} roughness={1} />
      <Box position={[0.48, 0.66, 0.07]} size={[0.85, 0.16, 0.68]} color={light} roughness={1} />
      <Box position={[-0.48, 0.9, -0.22]} size={[0.82, 0.45, 0.16]} color={light} roughness={1} />
      <Box position={[0.48, 0.9, -0.22]} size={[0.82, 0.45, 0.16]} color={light} roughness={1} />
      {[-1.0, 1.0].map((x) =>
        [-0.38, 0.38].map((z) => <Box key={`${x}-${z}`} position={[x, 0.1, z]} size={[0.09, 0.2, 0.09]} color={DARK_WOOD} />),
      )}
    </group>
  );
}

function ArmchairModel({ color }: { color: string }) {
  const light = shadeHex(color, 10);
  return (
    <group>
      <Box position={[0, 0.42, 0]} size={[0.95, 0.42, 0.9]} color={color} roughness={0.95} />
      <Box position={[0, 0.82, -0.34]} size={[0.95, 0.7, 0.2]} color={color} roughness={0.95} />
      <Box position={[-0.42, 0.66, 0]} size={[0.16, 0.5, 0.9]} color={shadeHex(color, -12)} roughness={0.95} />
      <Box position={[0.42, 0.66, 0]} size={[0.16, 0.5, 0.9]} color={shadeHex(color, -12)} roughness={0.95} />
      <Box position={[0, 0.66, 0.08]} size={[0.62, 0.16, 0.62]} color={light} roughness={1} />
      <Box position={[0, 0.88, -0.2]} size={[0.6, 0.42, 0.15]} color={light} roughness={1} />
    </group>
  );
}

function CoffeeTableModel({ color }: { color: string }) {
  return (
    <group>
      <Box position={[0, 0.42, 0]} size={[1.2, 0.07, 0.6]} color={color} roughness={0.6} />
      <Box position={[0, 0.14, 0]} size={[1.05, 0.04, 0.48]} color={shadeHex(color, -15)} roughness={0.7} />
      {[-0.52, 0.52].map((x) =>
        [-0.22, 0.22].map((z) => <Box key={`${x}-${z}`} position={[x, 0.2, z]} size={[0.07, 0.4, 0.07]} color={DARK_WOOD} />),
      )}
    </group>
  );
}

function TvConsoleModel({ color }: { color: string }) {
  return (
    <group>
      <Box position={[0, 0.34, 0]} size={[1.8, 0.5, 0.45]} color={color} roughness={0.65} />
      <Box position={[-0.44, 0.34, 0.24]} size={[0.8, 0.4, 0.03]} color={shadeHex(color, 9)} roughness={0.6} />
      <Box position={[0.44, 0.34, 0.24]} size={[0.8, 0.4, 0.03]} color={shadeHex(color, 9)} roughness={0.6} />
      {[-0.8, 0.8].map((x) => (
        <Box key={x} position={[x, 0.05, 0.12]} size={[0.08, 0.1, 0.08]} color={DARK_WOOD} />
      ))}
      <Box position={[0, 1.18, -0.1]} size={[1.55, 0.88, 0.06]} color="#14181d" roughness={0.35} metalness={0.3} />
      <Box
        position={[0, 1.18, -0.06]}
        size={[1.42, 0.76, 0.015]}
        color="#24344a"
        roughness={0.25}
        emissive="#35506e"
        emissiveIntensity={0.55}
        castShadow={false}
      />
      <Box position={[0, 0.66, -0.1]} size={[0.3, 0.14, 0.18]} color="#14181d" />
    </group>
  );
}

const BOOK_COLORS = ['#9b3b32', '#31485f', '#7a8b6f', '#c9a24b', '#5b7a99', '#8a4b6e', '#a8503c'];

function BookshelfModel({ color }: { color: string }) {
  const shelfY = [0.16, 0.66, 1.16];
  return (
    <group>
      <Box position={[-0.77, 0.95, 0]} size={[0.06, 1.9, 0.36]} color={color} roughness={0.65} />
      <Box position={[0.77, 0.95, 0]} size={[0.06, 1.9, 0.36]} color={color} roughness={0.65} />
      <Box position={[0, 1.87, 0]} size={[1.6, 0.06, 0.36]} color={color} roughness={0.65} />
      <Box position={[0, 0.95, -0.16]} size={[1.5, 1.85, 0.03]} color={shadeHex(color, -18)} roughness={0.8} />
      {[...shelfY, 1.62].map((y) => (
        <Box key={y} position={[0, y, 0]} size={[1.5, 0.05, 0.34]} color={shadeHex(color, 6)} roughness={0.65} />
      ))}
      {shelfY.map((baseY, row) =>
        Array.from({ length: 7 }, (_, i) => {
          const h = 0.3 + ((i * 7 + row * 3) % 3) * 0.05;
          const w = 0.07 + ((i + row) % 3) * 0.015;
          return (
            <Box
              key={`${row}-${i}`}
              position={[-0.58 + i * 0.19, baseY + 0.03 + h / 2, 0.01]}
              size={[w, h, 0.24]}
              color={BOOK_COLORS[(i + row * 2) % BOOK_COLORS.length]!}
              roughness={0.9}
            />
          );
        }),
      )}
    </group>
  );
}

function DiningTableModel({ color }: { color: string }) {
  return (
    <group>
      <Box position={[0, 0.72, 0]} size={[1.8, 0.07, 1.0]} color={color} roughness={0.55} />
      {[-0.82, 0.82].map((x) =>
        [-0.42, 0.42].map((z) => <Box key={`${x}-${z}`} position={[x, 0.35, z]} size={[0.08, 0.7, 0.08]} color={DARK_WOOD} />),
      )}
    </group>
  );
}

function ChairModel({ color }: { color: string }) {
  return (
    <group>
      <Box position={[0, 0.46, 0]} size={[0.46, 0.05, 0.44]} color={color} roughness={0.65} />
      <Box position={[0, 0.72, -0.2]} size={[0.46, 0.48, 0.05]} color={color} roughness={0.65} />
      <Box position={[0, 0.68, -0.16]} size={[0.38, 0.3, 0.03]} color={shadeHex(color, 10)} roughness={0.8} />
      {[-0.18, 0.18].map((x) =>
        [-0.17, 0.17].map((z) => <Box key={`${x}-${z}`} position={[x, 0.22, z]} size={[0.05, 0.44, 0.05]} color={DARK_WOOD} />),
      )}
    </group>
  );
}

function BedModel({ color }: { color: string }) {
  return (
    <group>
      <Box position={[0, 0.72, -1.06]} size={[1.8, 1.0, 0.12]} color={DARK_WOOD} roughness={0.6} />
      <Box position={[0, 0.24, 0]} size={[1.8, 0.28, 2.2]} color="#8a5a3b" roughness={0.65} />
      <Box position={[0, 0.5, 0.02]} size={[1.68, 0.26, 2.05]} color="#f3ead9" roughness={1} />
      <Box position={[0, 0.62, 0.42]} size={[1.7, 0.14, 1.3]} color={color} roughness={1} />
      <Box position={[-0.44, 0.68, -0.78]} size={[0.7, 0.16, 0.42]} color="#fffaf0" roughness={1} />
      <Box position={[0.44, 0.68, -0.78]} size={[0.7, 0.16, 0.42]} color="#fffaf0" roughness={1} />
      <Box position={[0, 0.55, 1.08]} size={[1.7, 0.35, 0.08]} color={shadeHex(color, -8)} roughness={1} />
    </group>
  );
}

function WardrobeModel({ color }: { color: string }) {
  return (
    <group>
      <Box position={[0, 1.05, 0]} size={[1.8, 2.1, 0.6]} color={color} roughness={0.65} />
      <Box position={[-0.45, 1.05, 0.31]} size={[0.84, 1.95, 0.03]} color={shadeHex(color, 7)} roughness={0.6} />
      <Box position={[0.45, 1.05, 0.31]} size={[0.84, 1.95, 0.03]} color={shadeHex(color, 7)} roughness={0.6} />
      <Cyl position={[-0.08, 1.1, 0.36]} args={[0.018, 0.018, 0.3, 10]} color="#c9a24b" metalness={0.8} roughness={0.3} />
      <Cyl position={[0.08, 1.1, 0.36]} args={[0.018, 0.018, 0.3, 10]} color="#c9a24b" metalness={0.8} roughness={0.3} />
      <Box position={[0, 2.13, 0]} size={[1.86, 0.06, 0.64]} color={DARK_WOOD} roughness={0.6} />
    </group>
  );
}

function DeskModel({ color }: { color: string }) {
  return (
    <group>
      <Box position={[0, 0.74, 0]} size={[1.4, 0.06, 0.66]} color={color} roughness={0.55} />
      <Box position={[0.52, 0.36, 0]} size={[0.42, 0.68, 0.58]} color={shadeHex(color, -10)} roughness={0.65} />
      <Box position={[0.52, 0.52, 0.3]} size={[0.34, 0.18, 0.03]} color={shadeHex(color, 8)} roughness={0.6} />
      <Box position={[-0.62, 0.37, 0.24]} size={[0.06, 0.74, 0.06]} color={DARK_WOOD} />
      <Box position={[-0.62, 0.37, -0.24]} size={[0.06, 0.74, 0.06]} color={DARK_WOOD} />
      <Box position={[-0.2, 1.08, -0.14]} size={[0.62, 0.4, 0.04]} color="#14181d" roughness={0.35} metalness={0.3} />
      <Box position={[-0.2, 1.08, -0.11]} size={[0.55, 0.34, 0.012]} color="#dfeaf2" emissive="#bcd3e2" emissiveIntensity={0.5} castShadow={false} />
      <Box position={[-0.2, 0.84, -0.14]} size={[0.08, 0.12, 0.08]} color="#14181d" />
    </group>
  );
}

function NightstandModel({ color }: { color: string }) {
  return (
    <group>
      <Box position={[0, 0.32, 0]} size={[0.52, 0.46, 0.42]} color={color} roughness={0.65} />
      <Box position={[0, 0.42, 0.22]} size={[0.42, 0.2, 0.03]} color={shadeHex(color, 9)} roughness={0.6} />
      <Cyl position={[0, 0.42, 0.26]} args={[0.022, 0.022, 0.14, 10]} color="#c9a24b" metalness={0.8} roughness={0.3} rotation={[0, 0, Math.PI / 2]} />
      {[-0.2, 0.2].map((x) =>
        [-0.14, 0.14].map((z) => <Box key={`${x}-${z}`} position={[x, 0.05, z]} size={[0.05, 0.1, 0.05]} color={DARK_WOOD} />),
      )}
    </group>
  );
}

function FloorLampModel({ color, lit }: { color: string; lit: boolean }) {
  return (
    <group>
      <Cyl position={[0, 0.03, 0]} args={[0.17, 0.19, 0.05, 20]} color={color} metalness={0.5} roughness={0.4} />
      <Cyl position={[0, 0.8, 0]} args={[0.022, 0.022, 1.55, 10]} color={color} metalness={0.5} roughness={0.4} />
      <Cyl
        position={[0, 1.5, 0]}
        args={[0.17, 0.23, 0.3, 20]}
        color="#f3e2c2"
        roughness={0.9}
        emissive="#ffb46b"
        emissiveIntensity={lit ? 1.15 : 0.08}
      />
      {lit ? <pointLight position={[0, 1.48, 0]} intensity={4} distance={4.2} color="#ffb46b" decay={1.6} /> : null}
    </group>
  );
}

function PlantModel({ color }: { color: string }) {
  return (
    <group>
      <Cyl position={[0, 0.22, 0]} args={[0.19, 0.14, 0.44, 18]} color={color} roughness={0.85} />
      <Cyl position={[0, 0.46, 0]} args={[0.21, 0.21, 0.07, 18]} color={shadeHex(color, -12)} roughness={0.85} />
      <Cyl position={[0, 0.68, 0]} args={[0.025, 0.035, 0.55, 8]} color="#5d3d28" roughness={0.9} />
      <mesh position={[0, 1.08, 0]} castShadow>
        <sphereGeometry args={[0.33, 14, 12]} />
        <meshStandardMaterial color="#4f7a45" roughness={1} />
      </mesh>
      <mesh position={[0.2, 0.92, 0.1]} castShadow>
        <sphereGeometry args={[0.23, 12, 10]} />
        <meshStandardMaterial color="#63915a" roughness={1} />
      </mesh>
      <mesh position={[-0.19, 0.95, -0.08]} castShadow>
        <sphereGeometry args={[0.21, 12, 10]} />
        <meshStandardMaterial color="#42663a" roughness={1} />
      </mesh>
    </group>
  );
}

function RugModel({ color }: { color: string }) {
  const texture = useMemo(() => {
    const tex = createPatternTexture('carpet', color);
    tex.repeat.set(1.4, 1);
    return tex;
  }, [color]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh position={[0, 0.02, 0]} receiveShadow>
      <boxGeometry args={[2.6, 0.035, 1.85]} />
      <meshStandardMaterial map={texture} roughness={1} />
    </mesh>
  );
}

function ToiletModel() {
  return (
    <group>
      <Cyl position={[0, 0.2, 0.1]} args={[0.16, 0.21, 0.4, 16]} color={CERAMIC} roughness={0.25} />
      <Cyl position={[0, 0.44, 0.08]} args={[0.27, 0.24, 0.12, 20]} color="#ffffff" roughness={0.22} scale={[1, 1, 1.35]} />
      <Box position={[0, 0.68, -0.28]} size={[0.46, 0.52, 0.17]} color={CERAMIC} roughness={0.25} />
      <Box position={[0, 0.96, -0.28]} size={[0.5, 0.06, 0.2]} color="#e6ebe8" roughness={0.3} />
    </group>
  );
}

function BathtubModel() {
  return (
    <group>
      <Box position={[0, 0.3, 0]} size={[1.72, 0.52, 0.78]} color="#ffffff" roughness={0.22} />
      <Box position={[0, 0.57, 0]} size={[1.5, 0.04, 0.58]} color="#cfe8e4" roughness={0.15} />
      <Box position={[0, 0.58, -0.36]} size={[1.74, 0.05, 0.06]} color="#eef2f0" roughness={0.25} />
      <Box position={[0, 0.58, 0.36]} size={[1.74, 0.05, 0.06]} color="#eef2f0" roughness={0.25} />
      {[-0.72, 0.72].map((x) =>
        [-0.28, 0.28].map((z) => <Box key={`${x}-${z}`} position={[x, 0.03, z]} size={[0.09, 0.06, 0.09]} color="#8a9490" metalness={0.5} roughness={0.4} />),
      )}
      <Cyl position={[-0.78, 0.68, 0]} args={[0.025, 0.025, 0.28, 10]} color="#9fb0aa" metalness={0.85} roughness={0.25} />
      <Cyl position={[-0.68, 0.8, 0]} args={[0.02, 0.02, 0.24, 10]} color="#9fb0aa" metalness={0.85} roughness={0.25} rotation={[0, 0, Math.PI / 2]} />
    </group>
  );
}

function SinkModel({ color }: { color: string }) {
  return (
    <group>
      <Box position={[0, 0.42, 0]} size={[0.95, 0.8, 0.52]} color={color} roughness={0.5} />
      <Box position={[-0.23, 0.45, 0.27]} size={[0.4, 0.62, 0.03]} color={shadeHex(color, 12)} roughness={0.45} />
      <Box position={[0.23, 0.45, 0.27]} size={[0.4, 0.62, 0.03]} color={shadeHex(color, 12)} roughness={0.45} />
      <Box position={[0, 0.85, 0]} size={[1.0, 0.06, 0.56]} color="#ffffff" roughness={0.2} />
      <Cyl position={[0, 0.87, 0.02]} args={[0.2, 0.16, 0.07, 20]} color="#dfe9e6" roughness={0.18} scale={[1.25, 1, 0.85]} />
      <Cyl position={[0, 0.99, -0.18]} args={[0.022, 0.022, 0.24, 10]} color="#9fb0aa" metalness={0.85} roughness={0.25} />
      <Cyl position={[0, 1.1, -0.1]} args={[0.018, 0.018, 0.2, 10]} color="#9fb0aa" metalness={0.85} roughness={0.25} rotation={[Math.PI / 2, 0, 0]} />
    </group>
  );
}

function MirrorModel({ color }: { color: string }) {
  return (
    <group>
      <Box position={[-0.32, 0.22, 0]} size={[0.06, 0.45, 0.06]} color={color} roughness={0.6} />
      <Box position={[0.32, 0.22, 0]} size={[0.06, 0.45, 0.06]} color={color} roughness={0.6} />
      <Box position={[0, 0.92, 0]} size={[0.82, 0.95, 0.05]} color={color} roughness={0.55} />
      {/* صفحه آینه از دو طرف دیده می‌شود تا پشت آینه هم ظاهر مناسبی داشته باشد */}
      <Box
        position={[0, 0.92, 0.01]}
        size={[0.68, 0.82, 0.055]}
        color="#c3d6dc"
        metalness={0.55}
        roughness={0.12}
        emissive="#a9c2ca"
        emissiveIntensity={0.35}
        castShadow={false}
      />
    </group>
  );
}

function ShowerModel({ color }: { color: string }) {
  return (
    <group>
      <Box position={[0, 0.05, 0]} size={[0.92, 0.1, 0.92]} color="#e8eeec" roughness={0.3} />
      <Box position={[0, 1.05, -0.44]} size={[0.9, 1.95, 0.04]} color="#9fc9d6" roughness={0.08} metalness={0.1} transparent opacity={0.42} castShadow={false} />
      <Box position={[-0.44, 1.05, 0]} size={[0.04, 1.95, 0.9]} color="#9fc9d6" roughness={0.08} metalness={0.1} transparent opacity={0.42} castShadow={false} />
      {[-0.44, 0.44].map((x) =>
        [-0.44, 0.44].map((z) => <Box key={`${x}-${z}`} position={[x, 1.02, z]} size={[0.05, 2.0, 0.05]} color={color} metalness={0.4} roughness={0.4} />),
      )}
      <Cyl position={[0, 1.78, -0.34]} args={[0.14, 0.14, 0.035, 18]} color="#9fb0aa" metalness={0.85} roughness={0.25} />
      <Cyl position={[0, 1.66, -0.4]} args={[0.02, 0.02, 0.3, 10]} color="#9fb0aa" metalness={0.85} roughness={0.25} />
      <Box position={[0, 2.0, 0]} size={[0.94, 0.05, 0.94]} color={color} metalness={0.3} roughness={0.4} />
    </group>
  );
}

/** Task 008 — مدل‌های رویه‌ای جایگزین برای دارایی‌های تازه (fallback هنگام بارگذاری GLB) */
function TvModel() {
  return (
    <group>
      <Box position={[0, 0.52, 0]} size={[1.3, 0.78, 0.05]} color="#14181d" roughness={0.35} metalness={0.3} />
      <Box position={[0, 0.52, 0.03]} size={[1.2, 0.68, 0.012]} color="#24344a" emissive="#35506e" emissiveIntensity={0.5} castShadow={false} />
      <Box position={[0, 0.09, 0]} size={[0.09, 0.18, 0.09]} color="#14181d" />
      <Box position={[0, 0.025, 0]} size={[0.55, 0.05, 0.22]} color="#14181d" />
    </group>
  );
}

function TvStandModel({ color }: { color: string }) {
  return (
    <group>
      <Box position={[0, 0.32, 0]} size={[1.7, 0.46, 0.45]} color={color} roughness={0.65} />
      <Box position={[-0.42, 0.32, 0.24]} size={[0.75, 0.36, 0.03]} color={shadeHex(color, 9)} roughness={0.6} />
      <Box position={[0.42, 0.32, 0.24]} size={[0.75, 0.36, 0.03]} color={shadeHex(color, 9)} roughness={0.6} />
      {[-0.75, 0.75].map((x) => (
        <Box key={x} position={[x, 0.05, 0.12]} size={[0.08, 0.1, 0.08]} color={DARK_WOOD} />
      ))}
    </group>
  );
}

function TableLampModel({ color, lit }: { color: string; lit: boolean }) {
  return (
    <group>
      <Cyl position={[0, 0.02, 0]} args={[0.11, 0.13, 0.04, 16]} color={color} metalness={0.5} roughness={0.4} />
      <Cyl position={[0, 0.28, 0]} args={[0.016, 0.016, 0.5, 10]} color={color} metalness={0.5} roughness={0.4} />
      <Cyl position={[0, 0.52, 0]} args={[0.12, 0.17, 0.22, 18]} color="#f3e2c2" roughness={0.9} emissive="#ffb46b" emissiveIntensity={lit ? 1.2 : 0.08} />
      {lit ? <pointLight position={[0, 0.52, 0]} intensity={2.2} distance={2.6} color="#ffb46b" decay={1.6} /> : null}
    </group>
  );
}

function RugPlainModel({ color }: { color: string }) {
  return (
    <group>
      <Box position={[0, 0.015, 0]} size={[2.4, 0.03, 1.7]} color={color} roughness={1} />
      <Box position={[0, 0.032, 0]} size={[2.15, 0.006, 1.45]} color={shadeHex(color, -12)} roughness={1} castShadow={false} />
    </group>
  );
}

function RoundTableModel({ color }: { color: string }) {
  return (
    <group>
      <Cyl position={[0, 0.71, 0]} args={[0.45, 0.45, 0.045, 28]} color={color} roughness={0.55} />
      <Cyl position={[0, 0.36, 0]} args={[0.045, 0.045, 0.68, 12]} color={DARK_WOOD} roughness={0.6} />
      <Cyl position={[0, 0.025, 0]} args={[0.26, 0.3, 0.05, 24]} color={color} roughness={0.6} />
    </group>
  );
}

function SideTableModel({ color }: { color: string }) {
  return (
    <group>
      <Box position={[0, 0.74, 0]} size={[0.55, 0.05, 0.45]} color={color} roughness={0.6} />
      <Box position={[0, 0.3, 0]} size={[0.46, 0.04, 0.36]} color={shadeHex(color, -12)} roughness={0.65} />
      {[-0.23, 0.23].map((x) =>
        [-0.17, 0.17].map((z) => <Box key={`${x}-${z}`} position={[x, 0.37, z]} size={[0.05, 0.74, 0.05]} color={DARK_WOOD} />),
      )}
    </group>
  );
}

function BathroomCabinetModel({ color }: { color: string }) {
  return (
    <group>
      <Box position={[0, 0.42, 0]} size={[0.7, 0.78, 0.4]} color={color} roughness={0.55} />
      <Box position={[-0.17, 0.45, 0.21]} size={[0.3, 0.62, 0.03]} color={shadeHex(color, 10)} roughness={0.5} />
      <Box position={[0.17, 0.45, 0.21]} size={[0.3, 0.62, 0.03]} color={shadeHex(color, 10)} roughness={0.5} />
      <Box position={[0, 0.83, 0]} size={[0.74, 0.045, 0.44]} color="#ffffff" roughness={0.25} />
      <Cyl position={[-0.04, 0.5, 0.24]} args={[0.014, 0.014, 0.16, 8]} color="#9fb0aa" metalness={0.8} roughness={0.3} />
      <Cyl position={[0.04, 0.5, 0.24]} args={[0.014, 0.014, 0.16, 8]} color="#9fb0aa" metalness={0.8} roughness={0.3} />
    </group>
  );
}

function MirrorWallModel({ color }: { color: string }) {
  return (
    <group>
      <Box position={[-0.26, 0.2, -0.02]} size={[0.05, 0.42, 0.05]} color={color} roughness={0.6} />
      <Box position={[0.26, 0.2, -0.02]} size={[0.05, 0.42, 0.05]} color={color} roughness={0.6} />
      <Box position={[0, 0.62, 0]} size={[0.65, 0.55, 0.045]} color={color} roughness={0.55} />
      <Box position={[0, 0.62, 0.03]} size={[0.54, 0.44, 0.015]} color="#c3d6dc" metalness={0.55} roughness={0.12} emissive="#a9c2ca" emissiveIntensity={0.35} castShadow={false} />
    </group>
  );
}

/**
 * Placeholder استاندارد Task 008 — وقتی فایل GLB در دسترس/سالم نیست،
 * یک پروکسی نیمه‌شفاف دقیقاً با ابعاد کاتالوگ نشان داده می‌شود تا
 * چیدمان، مقیاس و برخوردها همچنان درست بمانند و خطا پنهان نماند.
 */
export function PlaceholderModel({ item }: { item: FurnitureInstance }) {
  const catalog = getCatalogItem(item.catalogId);
  const [w, d, h] = catalog.size;
  return (
    <group>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={item.color} transparent opacity={0.38} roughness={0.9} depthWrite={false} />
        <Edges color="#8a3f32" />
      </mesh>
    </group>
  );
}

/** مرز خطای بارگذاری GLB: در صورت خرابی فایل، Placeholder استاندارد نمایش داده می‌شود */
class GltfErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }
  override render(): ReactNode {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function ProceduralModel({ item, lit }: { item: FurnitureInstance; lit: boolean }) {
  switch (item.type) {
    case 'sofa':
      return <SofaModel color={item.color} />;
    case 'armchair':
      return <ArmchairModel color={item.color} />;
    case 'coffeeTable':
      return <CoffeeTableModel color={item.color} />;
    case 'tvConsole':
      return <TvConsoleModel color={item.color} />;
    case 'bookshelf':
      return <BookshelfModel color={item.color} />;
    case 'diningTable':
      return <DiningTableModel color={item.color} />;
    case 'chair':
      return <ChairModel color={item.color} />;
    case 'bed':
      return <BedModel color={item.color} />;
    case 'wardrobe':
      return <WardrobeModel color={item.color} />;
    case 'desk':
      return <DeskModel color={item.color} />;
    case 'nightstand':
      return <NightstandModel color={item.color} />;
    case 'floorLamp':
      return <FloorLampModel color={item.color} lit={lit} />;
    case 'plant':
      return <PlantModel color={item.color} />;
    case 'rug':
      return <RugModel color={item.color} />;
    case 'toilet':
      return <ToiletModel />;
    case 'bathtub':
      return <BathtubModel />;
    case 'sink':
      return <SinkModel color={item.color} />;
    case 'mirror':
      return <MirrorModel color={item.color} />;
    case 'shower':
      return <ShowerModel color={item.color} />;
    case 'tv':
      return <TvModel />;
    case 'tvStand':
      return <TvStandModel color={item.color} />;
    case 'tableLamp':
      return <TableLampModel color={item.color} lit={lit} />;
    case 'rugPlain':
      return <RugPlainModel color={item.color} />;
    case 'roundTable':
      return <RoundTableModel color={item.color} />;
    case 'sideTable':
      return <SideTableModel color={item.color} />;
    case 'bathroomCabinet':
      return <BathroomCabinetModel color={item.color} />;
    case 'mirrorWall':
      return <MirrorWallModel color={item.color} />;
    default:
      return <SofaModel color={item.color} />;
  }
}

/**
 * رندر GLB طبق قرارداد Task 004 (docs/ASSET-CATALOG.md):
 * - بارگذاری تنبل با useGLTF هنگام اولین حضور در صحنه (کش Drei)
 * - نرمال‌سازی یکنواخت: مرکز footprint روی مبدأ، کف مدل روی y=0،
 *   مقیاس بر اساس fitBy و ابعاد هدف کاتالوگ
 * - رنگ‌آمیزی فقط روی متریال‌های نام‌برده در tintMaterials
 *   (مثلاً بدنه پارچه‌ای مبل = carpet)، بقیه متریال‌های فایل دست‌نخورده می‌مانند
 */
function GltfFurnitureModel({
  entry,
  item,
  lit,
}: {
  entry: AssetCatalogEntry;
  item: FurnitureInstance;
  lit: boolean;
}) {
  const gltf = useGLTF(entry.assetPath ?? '');

  const prepared = useMemo((): {
    object: THREE.Object3D;
    scale: number;
    offset: [number, number, number];
  } => {
    const cloned = gltf.scene.clone(true);

    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    box.getSize(size);
    const center = new THREE.Vector3();
    box.getCenter(center);

    const fitDenominator = Math.max(entry.fitBy === 'width' ? size.x : size.y, 1e-6);
    const fitTarget = entry.fitBy === 'width' ? entry.sizeMeters[0] : entry.sizeMeters[2];
    const scale = (fitTarget / fitDenominator) * (entry.displayScale ?? 1);

    const matCache = new Map<THREE.Material, THREE.Material>();
    const cloneMaterial = (mat: THREE.Material): THREE.Material => {
      const cached = matCache.get(mat);
      if (cached) return cached;
      const copy = mat.clone() as THREE.MeshStandardMaterial;
      if (entry.tintMaterials.includes(copy.name)) {
        copy.color.set(item.color);
      }
      if (lit && entry.glowMaterials?.includes(copy.name)) {
        copy.emissive.set('#ffb46b');
        copy.emissiveIntensity = 1.1;
      }
      matCache.set(mat, copy);
      return copy;
    };

    cloned.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      const original = mesh.material;
      const mats = Array.isArray(original) ? original.map(cloneMaterial) : cloneMaterial(original);
      mesh.material = mats;
      const matList = Array.isArray(mats) ? mats : [mats];
      const hasTransparent = matList.some(
        (m) => m.name === 'glass' || (m as THREE.MeshStandardMaterial).transparent,
      );
      mesh.castShadow = !hasTransparent;
      mesh.receiveShadow = true;
    });

    return {
      object: cloned,
      scale,
      offset: [-center.x * scale, -box.min.y * scale, -center.z * scale],
    };
  }, [gltf.scene, entry, item.color, lit]);

  const rotationOffset = THREE.MathUtils.degToRad(entry.rotationOffsetY ?? 0);

  return (
    <group rotation={[0, rotationOffset, 0]}>
      <group scale={prepared.scale} position={prepared.offset}>
        <primitive object={prepared.object} />
      </group>
    </group>
  );
}

interface FurnitureItemProps {
  item: FurnitureInstance;
  selected: boolean;
  lit: boolean;
}

export function FurnitureItem({ item, selected, lit }: FurnitureItemProps) {
  const select = useRoomStore((s) => s.select);
  const setDragging = useRoomStore((s) => s.setDragging);
  const catalog = getCatalogItem(item.catalogId);
  const entry = getAssetEntry(item.catalogId);
  const ringRadius = Math.max(catalog.size[0], catalog.size[1]) * 0.72 + 0.12;

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    select(item.uid);
    setDragging(item.uid);
    // فاصله نشانگر تا مرکز آیتم باید روی صفحه کف (y=0) سنجیده شود،
    // وگرنه آیتم هنگام اولین حرکت یک پرش خواهد داشت.
    const floorPoint = new THREE.Vector3();
    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hit = e.ray.intersectPlane(floorPlane, floorPoint) ? floorPoint : e.point;
    dragState.offsetX = hit.x - item.position[0];
    dragState.offsetZ = hit.z - item.position[1];
  };

  return (
    <group
      position={[item.position[0], 0, item.position[1]]}
      rotation={[0, THREE.MathUtils.degToRad(item.rotationY), 0]}
      onPointerDown={handlePointerDown}
    >
      {entry.format === 'glb' && entry.assetPath ? (
        <GltfErrorBoundary fallback={<PlaceholderModel item={item} />}>
          <Suspense fallback={<ProceduralModel item={item} lit={lit} />}>
            <GltfFurnitureModel entry={entry} item={item} lit={lit} />
          </Suspense>
        </GltfErrorBoundary>
      ) : (
        <ProceduralModel item={item} lit={lit} />
      )}
      {selected ? (
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[ringRadius, ringRadius + 0.05, 40]} />
          <meshBasicMaterial color="#c85f3e" transparent opacity={0.9} side={THREE.DoubleSide} />
        </mesh>
      ) : null}
    </group>
  );
}
