import { memo, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { BathroomConfig, CurtainConfig, RoomDimensions, WallConfig, FloorConfig } from '@/store/types';
import { wallMaterialDef, floorMaterialDef, curtainMaterialDef } from '@/data/materials';
import { makeWallTexture, makeFloorTexture, makeCurtainTexture, shade } from './textures';
import { FurnitureModel } from './FurnitureModel';
import type { WallVisibilityMode } from '@/shared/contracts';

// Canonical definition lives in `@/shared/contracts` (Task 013/S0). RoomShell
// re-exports it so existing scene imports stay valid — one definition only.
export type { WallVisibilityMode };

interface RoomShellProps {
  dimensions: RoomDimensions;
  wall: WallConfig;
  floor: FloorConfig;
  curtain: CurtainConfig;
  bathroom: BathroomConfig;
  background: string;
  wallVisibility?: WallVisibilityMode;
}

const WALL_T = 0.12; // wall thickness

function WallBox({
  p,
  s,
  texture,
  roughness,
  metalness,
}: {
  p: [number, number, number];
  s: [number, number, number];
  texture: THREE.Texture;
  roughness: number;
  metalness: number;
}) {
  return (
    <mesh position={p} receiveShadow castShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial map={texture} roughness={roughness} metalness={metalness} />
    </mesh>
  );
}

function CurtainPanel({
  centerX,
  width,
  height,
  centerY,
  z,
  texture,
  roughness,
}: {
  centerX: number;
  width: number;
  height: number;
  centerY: number;
  z: number;
  texture: THREE.Texture;
  roughness: number;
}) {
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(Math.max(width, 0.05), height, 28, 8);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const fold = Math.sin(x * 16) * 0.035 + Math.sin(x * 5 + 1) * 0.015;
      pos.setZ(i, fold * (1 - (y / height + 0.5) * 0.35));
    }
    geo.computeVertexNormals();
    return geo;
  }, [width, height]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh position={[centerX, centerY, z]} geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial map={texture} roughness={roughness} side={THREE.DoubleSide} />
    </mesh>
  );
}

function RoomShellComponent({
  dimensions,
  wall,
  floor,
  curtain,
  bathroom,
  background,
  wallVisibility = 'open',
}: RoomShellProps) {
  const { width: W, depth: D, height: H } = dimensions;
  const wallDef = wallMaterialDef(wall.material);
  const floorDef = floorMaterialDef(floor.material);
  const curtainDef = curtainMaterialDef(curtain.material);

  const wallTexture = useMemo(() => makeWallTexture(wall.material, wall.color), [wall.material, wall.color]);
  const floorTexture = useMemo(() => makeFloorTexture(floor.material, floor.color), [floor.material, floor.color]);
  const curtainTexture = useMemo(
    () => makeCurtainTexture(curtain.material, curtain.color),
    [curtain.material, curtain.color],
  );

  useEffect(() => {
    wallTexture.repeat.set(Math.max(1, Math.round(W / 1.6)), Math.max(1, Math.round(H / 1.6)));
    wallTexture.needsUpdate = true;
  }, [wallTexture, W, H]);

  useEffect(() => {
    floorTexture.repeat.set(Math.max(1, Math.round(W / 1.4)), Math.max(1, Math.round(D / 1.4)));
    floorTexture.needsUpdate = true;
  }, [floorTexture, W, D]);

  // Canvas textures are GPU resources; dispose the previous one whenever a
  // material/colour change (or unmount) replaces it.
  useEffect(() => () => wallTexture.dispose(), [wallTexture]);
  useEffect(() => () => floorTexture.dispose(), [floorTexture]);
  useEffect(() => () => curtainTexture.dispose(), [curtainTexture]);

  const showWalls = wallVisibility !== 'none';
  const showEnclosedWalls = wallVisibility === 'all';

  // Window geometry on the back wall (z = -D/2)
  const winW = Math.min(2.6, W * 0.55);
  const winBottom = H > 2.7 ? 1.0 : 0.8;
  const winTop = Math.min(H - 0.4, 2.3);
  const winH = winTop - winBottom;
  const winCenterY = (winTop + winBottom) / 2;
  const backZ = -D / 2 - WALL_T / 2;
  const innerBackZ = -D / 2;

  const sideW = (W - winW) / 2;
  const frameColor = '#ece5d8';

  const fullPanelW = winW / 2 + 0.22;
  const effPanelW = fullPanelW * (1 - curtain.open * 0.68);
  const leftCenterX = -winW / 2 + effPanelW / 2 - 0.06 + curtain.open * 0.18;
  const rightCenterX = winW / 2 - effPanelW / 2 + 0.06 - curtain.open * 0.18;

  return (
    <group>
      {/* ----- Floor ----- */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[W, 0.1, D]} />
        <meshStandardMaterial map={floorTexture} roughness={floorDef.roughness} metalness={floorDef.metalness} />
      </mesh>
      {/* Floor slab edge / plinth look */}
      <mesh position={[0, -0.13, 0]} receiveShadow>
        <boxGeometry args={[W + 0.08, 0.06, D + 0.08]} />
        <meshStandardMaterial color={shade(floor.color, -0.25)} roughness={0.9} />
      </mesh>

      {/* ----- Back wall with window opening ----- */}
      {showWalls && (
        <>
      {/* left segment */}
      <WallBox
        p={[-winW / 2 - sideW / 2, H / 2, backZ]}
        s={[sideW, H, WALL_T]}
        texture={wallTexture}
        roughness={wallDef.roughness}
        metalness={wallDef.metalness}
      />
      {/* right segment */}
      <WallBox
        p={[winW / 2 + sideW / 2, H / 2, backZ]}
        s={[sideW, H, WALL_T]}
        texture={wallTexture}
        roughness={wallDef.roughness}
        metalness={wallDef.metalness}
      />
      {/* below window */}
      <WallBox
        p={[0, winBottom / 2, backZ]}
        s={[winW, winBottom, WALL_T]}
        texture={wallTexture}
        roughness={wallDef.roughness}
        metalness={wallDef.metalness}
      />
      {/* above window */}
      <WallBox
        p={[0, (winTop + H) / 2, backZ]}
        s={[winW, H - winTop, WALL_T]}
        texture={wallTexture}
        roughness={wallDef.roughness}
        metalness={wallDef.metalness}
      />
        </>
      )}

      {/* ----- Left wall ----- */}
      {showWalls && (
        <WallBox
          p={[-W / 2 - WALL_T / 2, H / 2, 0]}
          s={[WALL_T, H, showEnclosedWalls ? D + WALL_T * 2 : D]}
          texture={wallTexture}
          roughness={wallDef.roughness}
          metalness={wallDef.metalness}
        />
      )}
      {/* ----- Right wall: pony wall in dollhouse/open view, full in enclosed view ----- */}
      {showWalls && !showEnclosedWalls && (
        <>
          <WallBox
            p={[W / 2 + WALL_T / 2, 0.55, -D / 4]}
            s={[WALL_T, 1.1, D / 2]}
            texture={wallTexture}
            roughness={wallDef.roughness}
            metalness={wallDef.metalness}
          />
          <mesh position={[W / 2 + WALL_T / 2, 1.12, -D / 4]} receiveShadow castShadow>
            <boxGeometry args={[WALL_T + 0.05, 0.045, D / 2]} />
            <meshStandardMaterial color="#e9e1cf" roughness={0.55} />
          </mesh>
        </>
      )}
      {showEnclosedWalls && (
        <>
          <WallBox
            p={[W / 2 + WALL_T / 2, H / 2, 0]}
            s={[WALL_T, H, D + WALL_T * 2]}
            texture={wallTexture}
            roughness={wallDef.roughness}
            metalness={wallDef.metalness}
          />
          {/* Front wall (only in the enclosed/all-walls view) */}
          <WallBox
            p={[0, H / 2, D / 2 + WALL_T / 2]}
            s={[W + WALL_T * 2, H, WALL_T]}
            texture={wallTexture}
            roughness={wallDef.roughness}
            metalness={wallDef.metalness}
          />
        </>
      )}

      {/* ----- Baseboards ----- */}
      {showWalls && (
        <>
          <mesh position={[0, 0.07, innerBackZ + 0.015]} receiveShadow>
            <boxGeometry args={[W, 0.14, 0.03]} />
            <meshStandardMaterial color="#f3eee3" roughness={0.6} />
          </mesh>
          <mesh position={[-W / 2 + 0.015, 0.07, 0]} receiveShadow>
            <boxGeometry args={[0.03, 0.14, showEnclosedWalls ? D + WALL_T * 2 : D]} />
            <meshStandardMaterial color="#f3eee3" roughness={0.6} />
          </mesh>
          {showEnclosedWalls && (
            <>
              <mesh position={[W / 2 - 0.015, 0.07, 0]} receiveShadow>
                <boxGeometry args={[0.03, 0.14, D]} />
                <meshStandardMaterial color="#f3eee3" roughness={0.6} />
              </mesh>
              <mesh position={[0, 0.07, D / 2 - 0.015]} receiveShadow>
                <boxGeometry args={[W, 0.14, 0.03]} />
                <meshStandardMaterial color="#f3eee3" roughness={0.6} />
              </mesh>
            </>
          )}
        </>
      )}

      {/* ----- Window frame + glass ----- */}
      {showWalls && (
      <group position={[0, 0, innerBackZ]}>
        {/* frame sides */}
        {[-winW / 2, winW / 2].map((x) => (
          <mesh key={`f${x}`} position={[x, winCenterY, -0.03]} castShadow>
            <boxGeometry args={[0.09, winH + 0.09, 0.16]} />
            <meshStandardMaterial color={frameColor} roughness={0.5} />
          </mesh>
        ))}
        {[winBottom, winTop].map((y) => (
          <mesh key={`fh${y}`} position={[0, y, -0.03]} castShadow>
            <boxGeometry args={[winW + 0.09, 0.09, 0.16]} />
            <meshStandardMaterial color={frameColor} roughness={0.5} />
          </mesh>
        ))}
        {/* mullions */}
        <mesh position={[0, winCenterY, -0.05]}>
          <boxGeometry args={[0.05, winH, 0.05]} />
          <meshStandardMaterial color={frameColor} roughness={0.5} />
        </mesh>
        <mesh position={[0, winCenterY, -0.05]}>
          <boxGeometry args={[winW, 0.05, 0.05]} />
          <meshStandardMaterial color={frameColor} roughness={0.5} />
        </mesh>
        {/* glass */}
        <mesh position={[0, winCenterY, -0.09]}>
          <planeGeometry args={[winW, winH]} />
          <meshStandardMaterial color="#bcd9ea" transparent opacity={0.16} roughness={0.1} metalness={0.2} />
        </mesh>
        {/* sill */}
        <mesh position={[0, winBottom - 0.045, 0.04]} castShadow receiveShadow>
          <boxGeometry args={[winW + 0.24, 0.045, 0.22]} />
          <meshStandardMaterial color={frameColor} roughness={0.5} />
        </mesh>
      </group>
      )}

      {/* Outside backdrop visible through window */}
      {showWalls && (
        <mesh position={[0, H / 2, -D / 2 - 2.4]}>
          <planeGeometry args={[W + 6, H + 3]} />
          <meshBasicMaterial color={shade(background, 0.05)} />
        </mesh>
      )}

      {/* ----- Curtains ----- */}
      {showWalls && curtain.enabled && (
        <group>
          <mesh position={[0, winTop + 0.16, innerBackZ + 0.16]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.018, 0.018, winW + 0.7, 12]} />
            <meshStandardMaterial color="#8a7a5f" roughness={0.35} metalness={0.8} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={`fin${s}`} position={[s * (winW / 2 + 0.36), winTop + 0.16, innerBackZ + 0.16]} castShadow>
              <sphereGeometry args={[0.045, 14, 12]} />
              <meshStandardMaterial color="#8a7a5f" roughness={0.35} metalness={0.8} />
            </mesh>
          ))}
          <CurtainPanel
            centerX={leftCenterX}
            width={effPanelW}
            height={winH + 0.42}
            centerY={winCenterY - 0.08}
            z={innerBackZ + 0.15}
            texture={curtainTexture}
            roughness={curtainDef.roughness}
          />
          <CurtainPanel
            centerX={rightCenterX}
            width={effPanelW}
            height={winH + 0.42}
            centerY={winCenterY - 0.08}
            z={innerBackZ + 0.15}
            texture={curtainTexture}
            roughness={curtainDef.roughness}
          />
        </group>
      )}

      {/* ----- Bathroom zone ----- */}
      {bathroom.enabled && (
        <BathroomZone bathroom={bathroom} W={W} D={D} H={H} wallsHidden={!showWalls} />
      )}
    </group>
  );
}

export const RoomShell = memo(RoomShellComponent);

function BathroomZone({
  bathroom,
  W,
  D,
  H,
  wallsHidden = false,
}: {
  bathroom: BathroomConfig;
  W: number;
  D: number;
  H: number;
  wallsHidden?: boolean;
}) {
  const wallTexture = useMemo(
    () => makeWallTexture(bathroom.wallMaterial, bathroom.wallColor),
    [bathroom.wallMaterial, bathroom.wallColor],
  );
  const floorTexture = useMemo(
    () => makeFloorTexture(bathroom.floorMaterial, bathroom.floorColor),
    [bathroom.floorMaterial, bathroom.floorColor],
  );
  useEffect(() => {
    wallTexture.repeat.set(1.5, 1.5);
    floorTexture.repeat.set(1.5, 1.5);
  }, [wallTexture, floorTexture]);

  useEffect(() => () => wallTexture.dispose(), [wallTexture]);
  useEffect(() => () => floorTexture.dispose(), [floorTexture]);

  const zoneW = Math.min(2.2, W * 0.42);
  const zoneD = Math.min(2.4, D * 0.55);
  const cx = W / 2 - zoneW / 2;
  const cz = -D / 2 + zoneD / 2;

  const wallDef = wallMaterialDef(bathroom.wallMaterial);
  const floorDef = floorMaterialDef(bathroom.floorMaterial);

  return (
    <group position={[cx, 0, cz]}>
      {/* zone floor overlay */}
      <mesh position={[0, 0.006, 0]} receiveShadow>
        <boxGeometry args={[zoneW, 0.012, zoneD]} />
        <meshStandardMaterial map={floorTexture} roughness={floorDef.roughness} metalness={floorDef.metalness} />
      </mesh>
      {/* short partition wall (toward room) */}
      {!wallsHidden && (
        <mesh position={[-zoneW / 2, H * 0.32, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.06, H * 0.64, zoneD]} />
          <meshStandardMaterial map={wallTexture} roughness={wallDef.roughness} metalness={wallDef.metalness} />
        </mesh>
      )}
      {/* glass screen toward room front */}
      {!wallsHidden && (
        <mesh position={[0, H * 0.36, zoneD / 2]} receiveShadow>
          <boxGeometry args={[zoneW, H * 0.72, 0.03]} />
          <meshStandardMaterial color="#bcd9ea" transparent opacity={0.22} roughness={0.1} metalness={0.2} />
        </mesh>
      )}

      {/* Fixtures (auto-placed; catalog items remain available too) */}
      {/* Fixture offsets sized to the catalog footprints (Task 016): the
          rotated tub is 1.6 m long, so its centre sits 0.86 m from the zone
          back edge; sink/toilet share the right column clear of the tub. */}
      {bathroom.hasBathtub && (
        <group position={[-zoneW / 2 + 0.38, 0, -zoneD / 2 + 0.86]} rotation={[0, Math.PI / 2, 0]}>
          <FurnitureModel type="bathtub" />
        </group>
      )}
      {bathroom.hasSink && (
        <group position={[zoneW / 2 - 0.3, 0, -zoneD / 2 + 0.3]}>
          <FurnitureModel type="sink" />
        </group>
      )}
      {bathroom.hasMirror && bathroom.hasSink && (
        <group position={[zoneW / 2 - 0.3, 1.15, -zoneD / 2 + 0.06]}>
          <FurnitureModel type="mirror" />
        </group>
      )}
      {bathroom.hasToilet && (
        <group position={[zoneW / 2 - 0.3, 0, -zoneD / 2 + 1.35]}>
          <FurnitureModel type="toilet" />
        </group>
      )}
      {bathroom.hasShower && (
        <group position={[-zoneW / 2 + 0.42, 0, zoneD / 2 - 0.45]}>
          {/* shower tray + head */}
          <mesh position={[0, 0.03, 0]} receiveShadow>
            <boxGeometry args={[0.85, 0.06, 0.85]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.3} />
          </mesh>
          <ShowerColumn />
          <mesh position={[0, 1.05, 0]} >
            <boxGeometry args={[0.85, 2.1, 0.03]} />
            <meshStandardMaterial color="#bcd9ea" transparent opacity={0.25} roughness={0.1} />
          </mesh>
          <mesh position={[-0.42, 1.05, 0]} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[0.85, 2.1, 0.03]} />
            <meshStandardMaterial color="#bcd9ea" transparent opacity={0.25} roughness={0.1} />
          </mesh>
        </group>
      )}
    </group>
  );
}

/** Tiny shower column rendered inline in the bathroom zone. */
function ShowerColumn() {
  return (
    <group position={[0, 0, -0.36]}>
      <mesh position={[0, 1.0, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 2.0, 10]} />
        <meshStandardMaterial color="#a8b2c1" roughness={0.3} metalness={0.85} />
      </mesh>
      <mesh position={[0, 1.98, 0.12]} rotation={[Math.PI / 2.6, 0, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 0.3, 10]} />
        <meshStandardMaterial color="#a8b2c1" roughness={0.3} metalness={0.85} />
      </mesh>
      <mesh position={[0, 2.02, 0.24]} castShadow>
        <cylinderGeometry args={[0.09, 0.11, 0.04, 16]} />
        <meshStandardMaterial color="#c7d2e0" roughness={0.3} metalness={0.85} />
      </mesh>
    </group>
  );
}
