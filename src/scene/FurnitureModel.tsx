import { memo } from 'react';
import * as THREE from 'three';
import type { FurnitureType, Vec3 } from '@/store/types';
import { FURNITURE } from '@/data/furniture';
import { shade } from './textures';

// ---------------------------------------------------------------------------
// Small primitive helpers (front of every model faces +Z)
// ---------------------------------------------------------------------------

type P = { p?: Vec3; s: Vec3; c: string; r?: number; m?: number; rx?: number; ry?: number; rz?: number };

function B({ p = [0, 0, 0], s, c, r = 0.8, m = 0, rx, ry, rz }: P) {
  return (
    <mesh position={p} rotation={[rx ?? 0, ry ?? 0, rz ?? 0]} castShadow receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} roughness={r} metalness={m} />
    </mesh>
  );
}

function Cyl({
  p = [0, 0, 0],
  s,
  c,
  r = 0.7,
  m = 0,
  rx,
  ry,
  rz,
  seg = 20,
}: P & { seg?: number }) {
  return (
    <mesh position={p} rotation={[rx ?? 0, ry ?? 0, rz ?? 0]} castShadow receiveShadow>
      <cylinderGeometry args={[s[0] / 2, s[1] / 2, s[2] ?? s[1], seg]} />
      <meshStandardMaterial color={c} roughness={r} metalness={m} />
    </mesh>
  );
}

function Sph({
  p = [0, 0, 0],
  s,
  c,
  r = 0.8,
  m = 0,
  emissive,
  ei = 0,
}: {
  p?: Vec3;
  s: Vec3;
  c: string;
  r?: number;
  m?: number;
  emissive?: string;
  ei?: number;
}) {
  return (
    <mesh position={p} scale={s} castShadow receiveShadow>
      <sphereGeometry args={[0.5, 20, 16]} />
      <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={emissive ?? '#000000'} emissiveIntensity={ei} />
    </mesh>
  );
}

const WOOD = '#8b5a2b';
const WOOD_D = '#66401c';
const WHITE = '#f8fafc';
const METAL = '#a8b2c1';
const DARK = '#1f2937';

interface Props {
  type: FurnitureType;
  color?: string;
}

/** Stylized low-poly model for every catalog item. */
export const FurnitureModel = memo(function FurnitureModel({ type, color }: Props) {
  const def = FURNITURE[type];
  const c = color ?? def.color;
  const cL = shade(c, 0.06);
  const cD = shade(c, -0.08);
  const cDD = shade(c, -0.16);

  switch (type) {
    case 'sofa':
      return (
        <group>
          <B p={[0, 0.32, 0]} s={[2.1, 0.42, 0.95]} c={cD} />
          <B p={[0, 0.72, -0.38]} s={[2.1, 0.62, 0.22]} c={c} rx={-0.08} />
          <B p={[-0.96, 0.58, 0]} s={[0.2, 0.5, 0.95]} c={c} />
          <B p={[0.96, 0.58, 0]} s={[0.2, 0.5, 0.95]} c={c} />
          {[-0.58, 0, 0.58].map((x) => (
            <B key={x} p={[x, 0.56, 0.06]} s={[0.52, 0.16, 0.72]} c={cL} />
          ))}
          {[-0.58, 0, 0.58].map((x) => (
            <B key={`b${x}`} p={[x, 0.78, -0.22]} s={[0.52, 0.42, 0.16]} c={cL} rx={-0.18} />
          ))}
          <B p={[-0.35, 0.68, 0.12]} s={[0.34, 0.3, 0.12]} c="#d97706" ry={0.3} rx={-0.2} />
          <B p={[0.42, 0.68, 0.1]} s={[0.34, 0.3, 0.12]} c="#0f766e" ry={-0.25} rx={-0.2} />
          {[[-0.95, -0.4], [0.95, -0.4], [-0.95, 0.4], [0.95, 0.4]].map(([x, z], i) => (
            <Cyl key={i} p={[x, 0.06, z]} s={[0.07, 0.07, 0.12]} c={WOOD_D} />
          ))}
        </group>
      );

    case 'armchair':
      return (
        <group>
          <B p={[0, 0.3, 0]} s={[0.9, 0.38, 0.88]} c={cD} />
          <B p={[0, 0.68, -0.34]} s={[0.9, 0.58, 0.2]} c={c} rx={-0.08} />
          <B p={[-0.36, 0.55, 0]} s={[0.18, 0.44, 0.88]} c={c} />
          <B p={[0.36, 0.55, 0]} s={[0.18, 0.44, 0.88]} c={c} />
          <B p={[0, 0.52, 0.05]} s={[0.54, 0.15, 0.66]} c={cL} />
          <B p={[0, 0.74, -0.2]} s={[0.54, 0.4, 0.15]} c={cL} rx={-0.16} />
          {[[-0.36, -0.34], [0.36, -0.34], [-0.36, 0.34], [0.36, 0.34]].map(([x, z], i) => (
            <Cyl key={i} p={[x, 0.05, z]} s={[0.06, 0.06, 0.1]} c={WOOD_D} />
          ))}
        </group>
      );

    case 'pouf':
      return (
        <group>
          <Cyl p={[0, 0.2, 0]} s={[0.55, 0.48, 0.4]} c={c} seg={24} />
          <Sph p={[0, 0.38, 0]} s={[0.52, 0.18, 0.52]} c={cL} />
          <Cyl p={[0, 0.46, 0]} s={[0.05, 0.05, 0.03]} c={cDD} />
        </group>
      );

    case 'coffeeTable':
      return (
        <group>
          <B p={[0, 0.38, 0]} s={[1.1, 0.05, 0.6]} c={c} r={0.5} />
          <B p={[0, 0.12, 0]} s={[0.95, 0.03, 0.48]} c={cD} />
          {[[-0.48, -0.23], [0.48, -0.23], [-0.48, 0.23], [0.48, 0.23]].map(([x, z], i) => (
            <B key={i} p={[x, 0.19, z]} s={[0.06, 0.38, 0.06]} c={WOOD_D} />
          ))}
          <B p={[-0.25, 0.43, 0.05]} s={[0.3, 0.035, 0.22]} c="#0f766e" ry={0.25} />
          <B p={[-0.25, 0.465, 0.05]} s={[0.26, 0.03, 0.19]} c="#f5f0e6" ry={0.25} />
          <Cyl p={[0.3, 0.44, -0.08]} s={[0.09, 0.07, 0.08]} c={WHITE} r={0.4} />
        </group>
      );

    case 'diningTable':
      return (
        <group>
          <B p={[0, 0.72, 0]} s={[1.8, 0.06, 0.9]} c={c} r={0.45} />
          {[[-0.8, -0.36], [0.8, -0.36], [-0.8, 0.36], [0.8, 0.36]].map(([x, z], i) => (
            <B key={i} p={[x, 0.36, z]} s={[0.08, 0.72, 0.08]} c={cD} />
          ))}
          <Cyl p={[0, 0.82, 0]} s={[0.16, 0.12, 0.14]} c="#b45309" />
          <Sph p={[0, 0.95, 0]} s={[0.22, 0.18, 0.22]} c="#15803d" />
        </group>
      );

    case 'diningChair':
      return (
        <group>
          <B p={[0, 0.46, 0]} s={[0.48, 0.05, 0.46]} c={c} r={0.55} />
          {[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z], i) => (
            <B key={i} p={[x, 0.23, z]} s={[0.045, 0.46, 0.045]} c={cD} />
          ))}
          <B p={[-0.2, 0.72, -0.21]} s={[0.045, 0.55, 0.045]} c={cD} />
          <B p={[0.2, 0.72, -0.21]} s={[0.045, 0.55, 0.045]} c={cD} />
          <B p={[0, 0.82, -0.21]} s={[0.44, 0.09, 0.04]} c={c} />
          <B p={[0, 0.66, -0.21]} s={[0.44, 0.07, 0.04]} c={c} />
        </group>
      );

    case 'bed':
      return (
        <group>
          <B p={[0, 0.22, 0]} s={[1.8, 0.28, 2.0]} c={c} />
          <B p={[0, 1.05, -0.97]} s={[1.8, 1.1, 0.1]} c={cD} r={0.6} />
          <B p={[0, 0.62, -0.88]} s={[1.66, 0.22, 0.12]} c={cL} rx={-0.12} />
          <B p={[0, 0.42, 0.05]} s={[1.66, 0.2, 1.8]} c={WHITE} r={0.95} />
          <B p={[0, 0.47, 0.42]} s={[1.7, 0.14, 1.15]} c={cL} r={0.95} />
          <B p={[-0.42, 0.55, -0.68]} s={[0.62, 0.11, 0.38]} c="#fff7ed" r={1} rx={-0.08} />
          <B p={[0.42, 0.55, -0.68]} s={[0.62, 0.11, 0.38]} c="#fff7ed" r={1} rx={-0.08} />
          <B p={[0, 0.5, -0.28]} s={[1.2, 0.09, 0.3]} c={shade(c, 0.18)} r={1} />
        </group>
      );

    case 'nightstand':
      return (
        <group>
          <B p={[0, 0.25, 0]} s={[0.5, 0.5, 0.4]} c={c} r={0.6} />
          <B p={[0, 0.36, 0.21]} s={[0.42, 0.18, 0.02]} c={cD} />
          <B p={[0, 0.15, 0.21]} s={[0.42, 0.18, 0.02]} c={cD} />
          <Cyl p={[0, 0.36, 0.24]} s={[0.1, 0.1, 0.03]} c={METAL} m={0.8} r={0.35} rx={Math.PI / 2} />
          <Cyl p={[0, 0.15, 0.24]} s={[0.1, 0.1, 0.03]} c={METAL} m={0.8} r={0.35} rx={Math.PI / 2} />
        </group>
      );

    case 'wardrobe':
      return (
        <group>
          <B p={[0, 1.05, 0]} s={[1.6, 2.1, 0.6]} c={c} r={0.6} />
          <B p={[0, 2.14, 0]} s={[1.68, 0.08, 0.66]} c={cD} />
          <B p={[-0.4, 1.05, 0.31]} s={[0.74, 1.9, 0.03]} c={cL} />
          <B p={[0.4, 1.05, 0.31]} s={[0.74, 1.9, 0.03]} c={cL} />
          <Cyl p={[-0.07, 1.05, 0.36]} s={[0.03, 0.03, 0.28]} c={METAL} m={0.85} r={0.3} />
          <Cyl p={[0.07, 1.05, 0.36]} s={[0.03, 0.03, 0.28]} c={METAL} m={0.85} r={0.3} />
        </group>
      );

    case 'bookshelf': {
      const bookColors = ['#b91c1c', '#0f766e', '#b45309', '#1d4ed8', '#7c2d12', '#3f6212', '#6d28d9'];
      return (
        <group>
          <B p={[-0.56, 0.9, 0]} s={[0.05, 1.8, 0.35]} c={cD} />
          <B p={[0.56, 0.9, 0]} s={[0.05, 1.8, 0.35]} c={cD} />
          <B p={[0, 1.78, 0]} s={[1.2, 0.05, 0.35]} c={cD} />
          <B p={[0, 0.9, -0.15]} s={[1.15, 1.75, 0.03]} c={shade(c, -0.2)} />
          {[0.06, 0.52, 0.98, 1.44].map((y, si) => (
            <group key={si}>
              <B p={[0, y, 0]} s={[1.08, 0.04, 0.33]} c={c} />
              {[-0.42, -0.3, -0.16, 0.02, 0.18, 0.34, 0.46].map((x, bi) => {
                const h = 0.24 + ((si * 7 + bi * 3) % 4) * 0.035;
                return (
                  <B
                    key={bi}
                    p={[x, y + 0.02 + h / 2, 0.02]}
                    s={[0.09, h, 0.2]}
                    c={bookColors[(si + bi) % bookColors.length]}
                    rz={bi === 6 ? -0.16 : 0}
                  />
                );
              })}
            </group>
          ))}
        </group>
      );
    }

    case 'tvStand':
      return (
        <group>
          <B p={[0, 0.26, 0]} s={[1.6, 0.42, 0.42]} c={c} r={0.55} />
          <B p={[-0.4, 0.26, 0.22]} s={[0.72, 0.32, 0.03]} c={cD} />
          <B p={[0.4, 0.26, 0.22]} s={[0.72, 0.32, 0.03]} c={cD} />
          <B p={[0, 0.48, 0]} s={[1.66, 0.03, 0.46]} c={WOOD} r={0.45} />
          {[[-0.7, -0.15], [0.7, -0.15], [-0.7, 0.15], [0.7, 0.15]].map(([x, z], i) => (
            <B key={i} p={[x, 0.03, z]} s={[0.06, 0.06, 0.06]} c={DARK} />
          ))}
        </group>
      );

    case 'tv':
      return (
        <group>
          <B p={[0, 0.52, 0]} s={[1.25, 0.72, 0.05]} c="#0b0f16" r={0.35} m={0.3} />
          <B p={[0, 0.52, 0.028]} s={[1.17, 0.64, 0.005]} c="#164e63" r={0.15} m={0.4} />
          <B p={[0, 0.52, 0.032]} s={[0.9, 0.42, 0.004]} c="#155e75" r={0.1} m={0.5} />
          <B p={[0, 0.12, -0.03]} s={[0.14, 0.12, 0.08]} c={DARK} />
          <B p={[0, 0.015, 0]} s={[0.5, 0.03, 0.22]} c={DARK} />
          <mesh position={[0, 0.52, 0.04]}>
            <planeGeometry args={[1.17, 0.64]} />
            <meshBasicMaterial color="#0e7490" transparent opacity={0.18} />
          </mesh>
        </group>
      );

    case 'rug':
      return (
        <group>
          <B p={[0, 0.015, 0]} s={[2.4, 0.03, 1.6]} c={c} r={1} />
          <B p={[0, 0.032, 0]} s={[2.15, 0.006, 1.35]} c={cD} r={1} />
          <B p={[0, 0.034, 0]} s={[1.7, 0.006, 1.0]} c={shade(c, 0.1)} r={1} />
          <B p={[0, 0.036, 0]} s={[0.55, 0.006, 0.55]} c={cD} r={1} ry={Math.PI / 4} />
          <B p={[0, 0.038, 0]} s={[0.2, 0.006, 0.2]} c={shade(c, 0.22)} r={1} ry={Math.PI / 4} />
        </group>
      );

    case 'floorLamp':
      return (
        <group>
          <Cyl p={[0, 0.02, 0]} s={[0.3, 0.24, 0.04]} c={DARK} m={0.5} r={0.4} />
          <Cyl p={[0, 0.78, 0]} s={[0.035, 0.035, 1.5]} c={METAL} m={0.85} r={0.3} />
          <mesh position={[0, 1.48, 0]} castShadow>
            <cylinderGeometry args={[0.17, 0.13, 0.3, 20, 1, true]} />
            <meshStandardMaterial color="#fde68a" emissive="#f59e0b" emissiveIntensity={0.55} roughness={0.9} side={THREE.DoubleSide} />
          </mesh>
          <Sph p={[0, 1.46, 0]} s={[0.12, 0.12, 0.12]} c="#fff7d6" emissive="#fbbf24" ei={1.6} />
          <pointLight position={[0, 1.45, 0]} intensity={4} distance={5} decay={2} color="#ffd9a0" />
        </group>
      );

    case 'chandelier':
      return (
        <group>
          <Cyl p={[0, 0.85, 0]} s={[0.03, 0.03, 0.9]} c={METAL} m={0.85} r={0.3} />
          <Cyl p={[0, 0.42, 0]} s={[0.14, 0.1, 0.12]} c="#b45309" m={0.7} r={0.35} />
          <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.34, 0.025, 10, 36]} />
            <meshStandardMaterial color="#b45309" roughness={0.35} metalness={0.7} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2;
            return (
              <group key={i}>
                <Sph
                  p={[Math.cos(a) * 0.34, 0.42, Math.sin(a) * 0.34]}
                  s={[0.09, 0.13, 0.09]}
                  c="#fff3c4"
                  emissive="#f59e0b"
                  ei={2.2}
                />
              </group>
            );
          })}
          <Sph p={[0, 0.18, 0]} s={[0.1, 0.14, 0.1]} c="#fff3c4" emissive="#f59e0b" ei={2} />
          <pointLight position={[0, 0.35, 0]} intensity={14} distance={10} decay={1.8} color="#ffd9a0" />
        </group>
      );

    case 'plant':
      return (
        <group>
          <Cyl p={[0, 0.16, 0]} s={[0.34, 0.26, 0.32]} c="#b45309" r={0.85} />
          <Cyl p={[0, 0.34, 0]} s={[0.37, 0.37, 0.05]} c="#92400e" r={0.85} />
          <Cyl p={[0, 0.55, 0]} s={[0.05, 0.04, 0.45]} c="#6b4423" />
          <Sph p={[0, 0.85, 0]} s={[0.55, 0.5, 0.55]} c="#15803d" />
          <Sph p={[-0.18, 1.02, 0.1]} s={[0.38, 0.34, 0.38]} c="#16a34a" />
          <Sph p={[0.2, 0.98, -0.08]} s={[0.36, 0.36, 0.36]} c="#22c55e" />
        </group>
      );

    case 'toilet':
      return (
        <group>
          <Cyl p={[0, 0.2, -0.05]} s={[0.16, 0.24, 0.4]} c={WHITE} r={0.35} />
          <Sph p={[0, 0.4, 0.1]} s={[0.46, 0.2, 0.58]} c={WHITE} />
          <mesh position={[0, 0.5, 0.1]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1.25, 1]} castShadow>
            <torusGeometry args={[0.17, 0.045, 10, 24]} />
            <meshStandardMaterial color={shade(c, -0.04)} roughness={0.3} />
          </mesh>
          <B p={[0, 0.62, -0.28]} s={[0.46, 0.42, 0.16]} c={WHITE} r={0.35} />
          <B p={[0, 0.85, -0.28]} s={[0.5, 0.05, 0.2]} c={shade(c, -0.05)} r={0.35} />
          <B p={[0, 0.02, 0]} s={[0.34, 0.04, 0.5]} c={shade(c, -0.08)} r={0.5} />
        </group>
      );

    case 'sink':
      return (
        <group>
          <B p={[0, 0.38, 0]} s={[0.78, 0.72, 0.5]} c={c} r={0.5} />
          <B p={[0, 0.52, 0.26]} s={[0.6, 0.3, 0.02]} c={shade(c, -0.1)} />
          <Cyl p={[-0.28, 0.44, 0.3]} s={[0.03, 0.03, 0.12]} c={METAL} m={0.85} r={0.3} rx={Math.PI / 2} />
          <B p={[0, 0.77, 0]} s={[0.84, 0.06, 0.54]} c="#ffffff" r={0.25} />
          <B p={[0, 0.805, 0.02]} s={[0.52, 0.015, 0.3]} c="#cbd5e1" r={0.2} />
          <Cyl p={[0, 0.9, -0.18]} s={[0.05, 0.04, 0.22]} c={METAL} m={0.9} r={0.25} />
          <Cyl p={[0, 1.0, -0.1]} s={[0.04, 0.04, 0.18]} c={METAL} m={0.9} r={0.25} rz={0} rx={Math.PI / 2.4} />
        </group>
      );

    case 'bathtub':
      return (
        <group>
          <B p={[0, 0.28, 0]} s={[1.7, 0.52, 0.78]} c="#ffffff" r={0.3} />
          <B p={[0, 0.5, 0]} s={[1.5, 0.08, 0.58]} c="#bae6fd" r={0.15} />
          <B p={[0, 0.55, 0]} s={[1.52, 0.04, 0.6]} c="#e0f2fe" r={0.2} />
          <Cyl p={[-0.72, 0.62, 0]} s={[0.05, 0.04, 0.2]} c={METAL} m={0.9} r={0.25} />
          <Cyl p={[-0.72, 0.7, 0.07]} s={[0.04, 0.04, 0.16]} c={METAL} m={0.9} r={0.25} rx={Math.PI / 2.2} />
          {[[-0.7, -0.3], [0.7, -0.3], [-0.7, 0.3], [0.7, 0.3]].map(([x, z], i) => (
            <B key={i} p={[x, 0.03, z]} s={[0.09, 0.06, 0.09]} c={METAL} m={0.7} r={0.4} />
          ))}
          <Sph p={[0.25, 0.56, 0]} s={[0.3, 0.1, 0.24]} c="#f8fafc" />
        </group>
      );

    case 'mirror':
      return (
        <group>
          <B p={[0, 0.6, 0]} s={[0.84, 1.24, 0.045]} c="#92400e" r={0.4} m={0.3} />
          <B p={[0, 0.6, 0.026]} s={[0.74, 1.14, 0.01]} c="#a5d8f5" r={0.06} m={0.9} />
          <mesh position={[-0.12, 0.72, 0.033]} rotation={[0, 0, -0.35]}>
            <planeGeometry args={[0.1, 0.8]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.35} />
          </mesh>
        </group>
      );

    default:
      return (
        <group>
          <B p={[0, def.size[1] / 2, 0]} s={def.size} c={c} />
        </group>
      );
  }
});

