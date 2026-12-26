import { useEffect, useMemo } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import { createPatternTexture, floorPattern, shadeHex, wallPattern } from '../../lib/textures';
import { dragState } from '../../lib/dragState';
import { useRoomStore } from '../../store/useRoomStore';
import { getLightingPreset } from '../../data/lighting';

export function Room() {
  const room = useRoomStore((s) => s.room);
  const draggingUid = useRoomStore((s) => s.draggingUid);
  const moveItem = useRoomStore((s) => s.moveItem);
  const select = useRoomStore((s) => s.select);

  const floorTexture = useMemo(() => {
    const tex = createPatternTexture(floorPattern(room.floorMaterial), room.floorColor);
    tex.repeat.set(Math.max(1, room.width / 2.4), Math.max(1, room.depth / 2.4));
    return tex;
  }, [room.floorMaterial, room.floorColor, room.width, room.depth]);

  const wallTexture = useMemo(() => {
    const tex = createPatternTexture(wallPattern(room.wallMaterial), room.wallColor);
    tex.repeat.set(Math.max(1, room.width / 2.6), Math.max(1, room.height / 2.6));
    return tex;
  }, [room.wallMaterial, room.wallColor, room.width, room.height]);

  const artTexture = useMemo(() => {
    const tex = createPatternTexture('carpet', '#9b3b32');
    tex.repeat.set(1, 1);
    return tex;
  }, []);

  useEffect(() => () => floorTexture.dispose(), [floorTexture]);
  useEffect(() => () => wallTexture.dispose(), [wallTexture]);
  useEffect(() => () => artTexture.dispose(), [artTexture]);

  const lighting = getLightingPreset(room.lighting);
  const isBathroom = room.layoutId === 'bathroom';
  const winW = Math.min(2.1, room.width * 0.42);
  const winX = room.width * 0.16;
  const winY = room.height * 0.58;
  const wallRoughness = room.wallMaterial === 'tile' ? 0.35 : room.wallMaterial === 'brick' ? 0.95 : 0.9;
  const floorRoughness = room.floorMaterial === 'marble' || room.floorMaterial === 'tile' ? 0.3 : 0.85;

  const handleFloorMove = (e: ThreeEvent<PointerEvent>) => {
    if (!draggingUid) return;
    e.stopPropagation();
    moveItem(draggingUid, [e.point.x - dragState.offsetX, e.point.z - dragState.offsetZ]);
  };

  const curtainLight = shadeHex(room.curtainColor, 12);
  const curtainDark = shadeHex(room.curtainColor, -14);

  return (
    <group>
      {/* زمین بیرون اتاق برای سایه و حس مدل معماری */}
      <mesh position={[0, -0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#e7dfd0" roughness={1} />
      </mesh>

      {/* کف اتاق — سطح کشیدن مبلمان */}
      <mesh
        position={[0, 0, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onPointerMove={handleFloorMove}
        onPointerDown={(e) => {
          if (!draggingUid) select(null);
          e.stopPropagation();
        }}
      >
        <planeGeometry args={[room.width, room.depth]} />
        <meshStandardMaterial map={floorTexture} roughness={floorRoughness} />
      </mesh>

      {/* دیوار شمالی (پشت) */}
      <mesh position={[0, room.height / 2, -room.depth / 2 - 0.06]} receiveShadow castShadow>
        <boxGeometry args={[room.width + 0.24, room.height, 0.12]} />
        <meshStandardMaterial map={wallTexture} roughness={wallRoughness} />
      </mesh>
      {/* دیوار غربی */}
      <mesh position={[-room.width / 2 - 0.06, room.height / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.12, room.height, room.depth]} />
        <meshStandardMaterial map={wallTexture} roughness={wallRoughness} />
      </mesh>

      {/* قرنیز */}
      <mesh position={[0, 0.07, -room.depth / 2 + 0.02]}>
        <boxGeometry args={[room.width, 0.14, 0.04]} />
        <meshStandardMaterial color={shadeHex(room.wallColor, 28)} roughness={0.7} />
      </mesh>
      <mesh position={[-room.width / 2 + 0.02, 0.07, 0]}>
        <boxGeometry args={[0.04, 0.14, room.depth]} />
        <meshStandardMaterial color={shadeHex(room.wallColor, 28)} roughness={0.7} />
      </mesh>

      {/* پنجره روی دیوار پشت */}
      <group position={[winX, winY, -room.depth / 2 + 0.05]}>
        <mesh>
          <boxGeometry args={[winW + 0.16, 1.5, 0.07]} />
          <meshStandardMaterial color="#f7f2e7" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <boxGeometry args={[winW, 1.34, 0.03]} />
          <meshStandardMaterial
            color={lighting.windowColor}
            emissive={lighting.windowColor}
            emissiveIntensity={room.lighting === 'night' ? 0.25 : 0.85}
            roughness={0.15}
          />
        </mesh>
        <mesh position={[0, 0, 0.07]}>
          <boxGeometry args={[0.05, 1.34, 0.02]} />
          <meshStandardMaterial color="#f7f2e7" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.07]}>
          <boxGeometry args={[winW, 0.05, 0.02]} />
          <meshStandardMaterial color="#f7f2e7" roughness={0.5} />
        </mesh>
      </group>

      {/* پرده‌ها */}
      {!isBathroom ? (
        <group position={[winX, 0, -room.depth / 2 + 0.16]}>
          <mesh position={[0, winY + 0.92, 0.02]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.025, 0.025, winW + 0.9, 12]} />
            <meshStandardMaterial color="#6b5636" metalness={0.7} roughness={0.35} />
          </mesh>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * (winW / 2 + 0.18), winY + 0.05, 0]}>
              <mesh position={[0, 0, 0]} castShadow>
                <boxGeometry args={[0.42, 1.95, 0.07]} />
                <meshStandardMaterial color={room.curtainColor} roughness={1} />
              </mesh>
              {[-0.12, 0, 0.12].map((dx, i) => (
                <mesh key={dx} position={[dx, 0, 0.045]}>
                  <boxGeometry args={[0.07, 1.95, 0.03]} />
                  <meshStandardMaterial color={i === 1 ? curtainLight : curtainDark} roughness={1} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      ) : null}

      {/* تابلو با نقش سنتی روی دیوار غربی */}
      {!isBathroom ? (
        <group position={[-room.width / 2 + 0.07, room.height * 0.6, room.depth * 0.18]} rotation={[0, Math.PI / 2, 0]}>
          <mesh>
            <boxGeometry args={[1.35, 0.95, 0.05]} />
            <meshStandardMaterial color="#6b4630" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.035]}>
            <boxGeometry args={[1.2, 0.8, 0.02]} />
            <meshStandardMaterial map={artTexture} roughness={0.9} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
}
