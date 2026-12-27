import { Suspense, memo, useEffect, useRef, useState } from 'react';
import { Canvas, useThree, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls, TransformControls } from '@react-three/drei';
import * as THREE from 'three';
import { useRoomoraStore } from '@/store/useRoomoraStore';
import type { FurnitureItem } from '@/store/types';
import { lightingPreset } from '@/data/presets';
import { FURNITURE } from '@/data/furniture';
import { RoomShell, type WallVisibilityMode } from './RoomShell';
import { FurnitureModel } from './FurnitureModel';
import { canvasBridge } from './canvasBridge';
import { clampXZInsideRoom } from '@/store/slices/furnitureSlice';
import { clamp, faDigits } from '@/lib/utils';
import {
  BrickWall,
  Copy,
  MousePointer2,
  Move,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Ruler,
  Scaling,
  Trash2,
} from 'lucide-react';

/** Four explicit dimension templates required by Task 010 (metres). */
const DIMENSION_TEMPLATES = [
  { label: '۳×۴', width: 3, depth: 4, height: 2.8 },
  { label: '۴×۴', width: 4, depth: 4, height: 2.9 },
  { label: '۴×۵', width: 4, depth: 5, height: 3.0 },
  { label: '۵×۶', width: 5, depth: 6, height: 3.2 },
] as const;

const WALL_VIEW_OPTIONS: { id: WallVisibilityMode; label: string }[] = [
  { id: 'all', label: 'همه دیوارها' },
  { id: 'open', label: 'نمای باز' },
  { id: 'none', label: 'بدون دیوار' },
];

// Bounds rule lives in the store slice (single source of truth); the
// viewport reuses it for gizmo/drag clamping before committing to the store.
const clampXZ = clampXZInsideRoom;

/** Registers a dimension-aware camera reset + renderer into the bridge. */
function CameraBridge() {
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const controls = useThree((s) => s.controls) as unknown as {
    target: THREE.Vector3;
    update: () => void;
  } | null;

  // Explicit latest-frame render for PNG export (S6 Commit C): registers a
  // closure over the live gl/scene/camera so canvasBridge can force a fresh
  // frame of the current state immediately before capture.
  useEffect(() => {
    canvasBridge.renderFrame = () => {
      gl.render(scene, camera);
    };
    return () => {
      canvasBridge.renderFrame = null;
    };
  }, [gl, scene, camera]);

  useEffect(() => {
    if (!controls) return;
    canvasBridge.resetView = () => {
      const dims = useRoomoraStore.getState().project.dimensions;
      const dist = Math.max(dims.width, dims.depth) * 1.05 + 3.4;
      camera.position.set(dist * 0.58, dist * 0.5, dist * 0.78);
      controls.target.set(0, Math.min(1, dims.height * 0.25), 0);
      controls.update();
    };
    return () => {
      canvasBridge.resetView = null;
    };
  }, [camera, controls]);
  return null;
}

function LightingRig() {
  const lightingId = useRoomoraStore((s) => s.project.lighting);
  const dims = useRoomoraStore((s) => s.project.dimensions);
  const preset = lightingPreset(lightingId);
  const extent = Math.max(dims.width, dims.depth);
  return (
    <>
      <ambientLight intensity={preset.ambient} color={preset.tint} />
      <hemisphereLight args={[preset.tint, '#4a4238', preset.hemi]} />
      <directionalLight
        position={[extent * 0.9, extent * 1.1, extent * 0.7]}
        intensity={preset.key}
        color={preset.tint}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-extent}
        shadow-camera-right={extent}
        shadow-camera-top={extent}
        shadow-camera-bottom={-extent}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-bias={-0.0004}
      />
      <directionalLight
        position={[-extent * 0.8, extent * 0.5, -extent * 0.4]}
        intensity={preset.fill}
        color={preset.tint}
      />
    </>
  );
}

function SceneBackground() {
  const lightingId = useRoomoraStore((s) => s.project.lighting);
  const preset = lightingPreset(lightingId);
  return (
    <>
      <color attach="background" args={[preset.background]} />
      <fog attach="fog" args={[preset.background, 16, 34]} />
    </>
  );
}

function RoomShellConnected({ wallVisibility }: { wallVisibility: WallVisibilityMode }) {
  const dimensions = useRoomoraStore((s) => s.project.dimensions);
  const wall = useRoomoraStore((s) => s.project.wall);
  const floor = useRoomoraStore((s) => s.project.floor);
  const curtain = useRoomoraStore((s) => s.project.curtain);
  const bathroom = useRoomoraStore((s) => s.project.bathroom);
  const lightingId = useRoomoraStore((s) => s.project.lighting);
  return (
    <RoomShell
      dimensions={dimensions}
      wall={wall}
      floor={floor}
      curtain={curtain}
      bathroom={bathroom}
      background={lightingPreset(lightingId).background}
      wallVisibility={wallVisibility}
    />
  );
}

function FurnitureLayerConnected({ overlayObjects }: { overlayObjects: Set<THREE.Object3D> }) {
  const furniture = useRoomoraStore((s) => s.project.furniture);
  return (
    <>
      {furniture.map((item) => (
        <FurnitureInstance key={item.id} item={item} overlayObjects={overlayObjects} />
      ))}
    </>
  );
}

function CameraControls() {
  const dims = useRoomoraStore((s) => s.project.dimensions);
  const dragging = useRoomoraStore((s) => s.dragging);
  const maxDistance = Math.max(18, Math.hypot(dims.width, dims.depth) * 2.2);
  return (
    <OrbitControls
      makeDefault
      target={[0, 0.7, 0]}
      enableDamping
      dampingFactor={0.08}
      minDistance={2}
      maxDistance={maxDistance}
      maxPolarAngle={Math.PI / 2.05}
      enabled={!dragging}
    />
  );
}

const FurnitureInstance = memo(function FurnitureInstance({
  item,
  overlayObjects,
}: {
  item: FurnitureItem;
  /** TASK034: editor-only scene objects (selection box, gizmo) hidden during PNG export. */
  overlayObjects: Set<THREE.Object3D>;
}) {
  const selected = useRoomoraStore((s) => s.selectedId === item.id);
  const select = useRoomoraStore((s) => s.select);
  const updateItem = useRoomoraStore((s) => s.updateItem);
  const transformMode = useRoomoraStore((s) => s.transformMode);
  const setDragging = useRoomoraStore((s) => s.setDragging);
  const dims = useRoomoraStore((s) => s.project.dimensions);
  const [groupNode, setGroupNode] = useState<THREE.Group | null>(null);
  const [selMesh, setSelMesh] = useState<THREE.Mesh | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const controlsRef = useRef<any>(null);
  const dragRef = useRef({ active: false, offX: 0, offZ: 0, planeY: 0 });

  // TASK034: while selected, register this instance's editor overlays
  // (selection wireframe + TransformControls gizmo) so a PNG export can
  // synchronously hide them before rendering the capture (see
  // canvasBridge.setOverlaysVisible). Unregister on deselect/unmount.
  useEffect(() => {
    if (!selected) return;
    const added: THREE.Object3D[] = [];
    if (selMesh) {
      overlayObjects.add(selMesh);
      added.push(selMesh);
    }
    const controls = controlsRef.current as unknown as THREE.Object3D | null;
    if (controls) {
      overlayObjects.add(controls);
      added.push(controls);
    }
    return () => {
      added.forEach((o) => overlayObjects.delete(o));
    };
  }, [selected, groupNode, selMesh, overlayObjects]);

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    select(item.id);
  };

  const planePoint = (e: ThreeEvent<PointerEvent>) => {
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -dragRef.current.planeY);
    const pt = new THREE.Vector3();
    return e.ray.intersectPlane(plane, pt) ? pt : null;
  };

  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    // TASK034: the first press on an unselected item selects AND starts
    // the body drag in the same gesture (previously it only selected, so
    // the first drag orbited the camera instead of moving the item).
    // In rotate/scale modes there is no gizmo for this item yet, so the
    // press selects only and the gizmo handles the next gesture.
    // Orbiting empty space is untouched: it never hits an item handler,
    // and `setDragging(true)` below disables OrbitControls during drags.
    if (!selected) select(item.id);
    if (transformMode !== 'translate') return;
    if (controlsRef.current?.axis) return;
    dragRef.current.planeY = item.position[1];
    const pt = planePoint(e);
    if (!pt) return;
    e.stopPropagation();
    dragRef.current.active = true;
    dragRef.current.offX = item.position[0] - pt.x;
    dragRef.current.offZ = item.position[2] - pt.z;
    setDragging(true);
    (e.target as unknown as { setPointerCapture?: (id: number) => void }).setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!dragRef.current.active) return;
    const pt = planePoint(e);
    if (!pt) return;
    e.stopPropagation();
    const targetX = pt.x + dragRef.current.offX;
    const targetZ = pt.z + dragRef.current.offZ;
    const [x, z] = clampXZ(targetX, targetZ, FURNITURE[item.type].size, item.scale, item.rotationY, dims);
    if (groupNode) {
      // Local-only during drag: no store write / React render per pointer-move.
      groupNode.position.set(x, item.position[1], z);
    } else {
      updateItem(item.id, { position: [x, item.position[1], z] });
    }
  };

  const onPointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setDragging(false);
    (e.target as unknown as { releasePointerCapture?: (id: number) => void }).releasePointerCapture?.(e.pointerId);
    if (groupNode) {
      const [x, z] = clampXZ(
        groupNode.position.x,
        groupNode.position.z,
        FURNITURE[item.type].size,
        item.scale,
        item.rotationY,
        dims,
      );
      updateItem(item.id, { position: [x, item.position[1], z] });
    }
  };

  const buildPatchFromGroup = (g: THREE.Group): Partial<FurnitureItem> => {
    const def = FURNITURE[item.type];
    if (transformMode === 'translate') {
      const [x, z] = clampXZ(g.position.x, g.position.z, def.size, item.scale, item.rotationY, dims);
      return { position: [x, Math.max(0, g.position.y), z] };
    }
    if (transformMode === 'rotate') {
      const rotationY = g.rotation.y;
      const [x, z] = clampXZ(g.position.x, g.position.z, def.size, item.scale, rotationY, dims);
      return { position: [x, Math.max(0, g.position.y), z], rotationY };
    }
    const scale = clamp(g.scale.x, 0.5, 1.9);
    const [x, z] = clampXZ(g.position.x, g.position.z, def.size, scale, item.rotationY, dims);
    return { position: [x, Math.max(0, g.position.y), z], scale };
  };

  const onObjectChange = () => {
    const g = groupNode;
    if (!g) return;
    // Keep the gizmo visually inside the room without committing to the
    // store on every frame; the single commit happens on mouse-up.
    if (transformMode === 'scale') {
      const scale = clamp(g.scale.x, 0.5, 1.9);
      g.scale.setScalar(scale);
      const [x, z] = clampXZ(g.position.x, g.position.z, FURNITURE[item.type].size, scale, item.rotationY, dims);
      g.position.x = x;
      g.position.z = z;
    } else {
      const rotationY = transformMode === 'rotate' ? g.rotation.y : item.rotationY;
      const [x, z] = clampXZ(
        g.position.x,
        g.position.z,
        FURNITURE[item.type].size,
        item.scale,
        rotationY,
        dims,
      );
      g.position.x = x;
      g.position.z = z;
      g.position.y = Math.max(0, g.position.y);
      // TASK034 (defence in depth): the store contract is yaw-only
      // (rotationY). Never let a gizmo interaction leave a residual
      // tilt on X/Z — the commit path only persists rotation.y.
      g.rotation.x = 0;
      g.rotation.z = 0;
    }
  };

  const onMouseUp = () => {
    setDragging(false);
    if (groupNode) updateItem(item.id, buildPatchFromGroup(groupNode));
  };

  const def = FURNITURE[item.type];
  // Selection box is rendered inside the scaled group, so its local size must
  // be the unscaled footprint plus a scale-compensated padding.
  const selBox: [number, number, number] = [
    def.size[0] + 0.14 / item.scale,
    def.size[1] + 0.14 / item.scale,
    def.size[2] + 0.14 / item.scale,
  ];

  const group = (
    <group
      ref={setGroupNode}
      position={item.position}
      rotation={[0, item.rotationY, 0]}
      scale={[item.scale, item.scale, item.scale]}
      onClick={onClick}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      <FurnitureModel type={item.type} color={item.color} />
      {selected && (
        <mesh ref={setSelMesh} position={[0, selBox[1] / 2 - 0.02 / item.scale, 0]}>
          <boxGeometry args={selBox} />
          <meshBasicMaterial color="#a8503c" wireframe transparent opacity={0.55} />
        </mesh>
      )}
    </group>
  );

  if (!selected) return group;

  return (
    <>
      {group}
      {groupNode && (
        <TransformControls
          ref={controlsRef}
          object={groupNode}
          mode={transformMode}
          // Scale is uniform in the data contract (scalar `scale`), so the
          // gizmo exposes exactly ONE handle in scale mode: X. three.js
          // hides every handle whose name contains a hidden axis — with
          // showY/showZ off, the Y/Z arrows, XY/XZ planes and the centre
          // handle all disappear, leaving only X to drive the uniform
          // scalar (onObjectChange/buildPatchFromGroup read g.scale.x and
          // setScalar it). Previously Y/Z handles were visible but dead:
          // they changed scale.y/scale.z, which the scalar read discarded.
          // Rotation is yaw-only in the data contract (scalar rotationY),
          // so rotate mode exposes ONLY the Y ring (TASK034): the X/Z
          // rings would tilt the object around axes the store cannot
          // represent, and the commit path discards them — dead handles
          // that visually tip the item and then snap it back.
          // translate: X+Z (floor plane) · rotate: Y only · scale: X only.
          showX={transformMode !== 'rotate'}
          showY={transformMode === 'rotate'}
          showZ={transformMode === 'translate'}
          size={1.05}
          translationSnap={0.05}
          rotationSnap={Math.PI / 12}
          scaleSnap={0.05}
          onObjectChange={onObjectChange}
          onMouseDown={() => setDragging(true)}
          onMouseUp={onMouseUp}
        />
      )}
    </>
  );
});

function SelectedToolbar() {
  const selectedId = useRoomoraStore((s) => s.selectedId);
  const item = useRoomoraStore((s) => s.project.furniture.find((f) => f.id === s.selectedId));
  const mode = useRoomoraStore((s) => s.transformMode);
  const setMode = useRoomoraStore((s) => s.setTransformMode);
  const updateItem = useRoomoraStore((s) => s.updateItem);
  const duplicateItem = useRoomoraStore((s) => s.duplicateItem);
  const removeItem = useRoomoraStore((s) => s.removeItem);

  if (!selectedId || !item) return null;
  const label = FURNITURE[item.type].label;
  const rotateBy = (deg: number) =>
    updateItem(item.id, { rotationY: item.rotationY + (deg * Math.PI) / 180 });

  // TASK034: duplicateItem offsets the copy by (+0.35, +0.35) and then
  // clamps it back inside the room — at a corner the copy lands exactly
  // on the source. The store is out of scope for this task, so the 3D
  // toolbar fixes the overlap here: if the copy clamped onto the source
  // cell, nudge it to the first candidate cell (inward-first) whose
  // clamped position actually differs. Tiny rooms where every candidate
  // clamps onto the source are left overlapping (no legal cell exists).
  // NOTE: the Inspector's duplicate button still uses the raw store
  // action; aligning it needs the store/Inspector follow-up.
  const duplicateSelected = () => {
    const source = item;
    duplicateItem(source.id);
    const state = useRoomoraStore.getState();
    const copy = state.project.furniture.find((f) => f.id === state.selectedId);
    if (!copy || copy.id === source.id) return;
    // Compare with a 1 cm tolerance: the copy's clamped position and
    // the source's can differ by float dust (e.g. 1.755 vs 1.75 from
    // different clamp paths) while still being the same cell.
    const EPS = 0.01;
    const sameCell =
      Math.abs(copy.position[0] - source.position[0]) <= EPS &&
      Math.abs(copy.position[2] - source.position[2]) <= EPS;
    if (!sameCell) return;
    const def = FURNITURE[copy.type];
    const dirX = copy.position[0] > 0 ? -1 : 1;
    const dirZ = copy.position[2] > 0 ? -1 : 1;
    const candidates: [number, number][] = [
      [dirX * 0.35, dirZ * 0.35],
      [dirX * 0.35, 0],
      [0, dirZ * 0.35],
      [-dirX * 0.35, dirZ * 0.35],
      [dirX * 0.35, -dirZ * 0.35],
    ];
    for (const [dx, dz] of candidates) {
      const [x, z] = clampXZ(
        copy.position[0] + dx,
        copy.position[2] + dz,
        def.size,
        copy.scale,
        copy.rotationY,
        state.project.dimensions,
      );
      if (Math.abs(x - source.position[0]) > EPS || Math.abs(z - source.position[2]) > EPS) {
        updateItem(copy.id, { position: [x, copy.position[1], z] });
        return;
      }
    }
  };

  const btn =
    'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-inkWarm transition hover:bg-surface-muted';
  const active = 'bg-accent/90 text-white hover:bg-accent';

  return (
    <div
      dir="rtl"
      className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-line bg-surface/90 px-2.5 py-2 shadow-warm-md backdrop-blur"
    >
      <span className="px-1.5 text-xs font-semibold text-accent">{label}</span>
      <span className="mx-1 h-5 w-px bg-line" />
      <button type="button" className={`${btn} ${mode === 'translate' ? active : ''}`} onClick={() => setMode('translate')} title="جابه‌جایی">
        <Move size={15} /> جابه‌جایی
      </button>
      <button type="button" className={`${btn} ${mode === 'rotate' ? active : ''}`} onClick={() => setMode('rotate')} title="چرخش">
        <RefreshCw size={15} /> چرخش
      </button>
      <button type="button" className={`${btn} ${mode === 'scale' ? active : ''}`} onClick={() => setMode('scale')} title="تغییر اندازه">
        <Scaling size={15} /> اندازه
      </button>
      <span className="mx-1 h-5 w-px bg-line" />
      <button type="button" className={btn} onClick={() => rotateBy(-15)} title="چرخش ۱۵ درجه خلاف جهت عقربه‌ها">
        <RotateCcw size={15} />
      </button>
      <button type="button" className={btn} onClick={() => rotateBy(15)} title="چرخش ۱۵ درجه">
        <RotateCw size={15} />
      </button>
        <button type="button" className={btn} onClick={duplicateSelected} title="تکثیر">
        <Copy size={15} /> تکثیر
      </button>
      <button
        type="button"
        className={`${btn} text-danger hover:bg-danger-soft`}
        onClick={() => removeItem(item.id)}
        title="حذف"
      >
        <Trash2 size={15} /> حذف
      </button>
    </div>
  );
}

function StatsChip() {
  const count = useRoomoraStore((s) => s.project.furniture.length);
  const dims = useRoomoraStore((s) => s.project.dimensions);
  return (
    <div className="pointer-events-none absolute left-3 top-3 z-20 rounded-full border border-line bg-surface/80 px-3 py-1.5 text-[11px] text-inkWarm-secondary backdrop-blur">
      {`${faDigits(count)} جزء • ${faDigits(dims.width.toFixed(1))}×${faDigits(dims.depth.toFixed(1))} متر`}
    </div>
  );
}

function ViewportControls({
  wallVisibility,
  onWallVisibilityChange,
}: {
  wallVisibility: WallVisibilityMode;
  onWallVisibilityChange: (mode: WallVisibilityMode) => void;
}) {
  const dimensions = useRoomoraStore((s) => s.project.dimensions);
  const setDimensions = useRoomoraStore((s) => s.setDimensions);
  const pill = 'rounded-lg px-2 py-1 text-[11px] font-medium text-inkWarm transition hover:bg-surface-muted';
  const pillActive = 'bg-accent/90 text-white hover:bg-accent';

  return (
    <div className="absolute left-3 top-12 z-20 flex flex-col items-start gap-2">
      <div
        dir="rtl"
        className="flex items-center gap-1 rounded-2xl border border-line bg-surface/90 px-2 py-1.5 shadow-warm-md backdrop-blur"
        aria-label="نمایش دیوارها"
      >
        <BrickWall size={14} className="mx-1 text-accent" />
        {WALL_VIEW_OPTIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            className={`${pill} ${wallVisibility === o.id ? pillActive : ''}`}
            onClick={() => onWallVisibilityChange(o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>
      <div
        dir="rtl"
        className="flex items-center gap-1 rounded-2xl border border-line bg-surface/90 px-2 py-1.5 shadow-warm-md backdrop-blur"
        aria-label="قالب ابعاد اتاق"
      >
        <Ruler size={14} className="mx-1 text-accent" />
        {DIMENSION_TEMPLATES.map((t) => {
          const active =
            Math.abs(dimensions.width - t.width) < 0.01 &&
            Math.abs(dimensions.depth - t.depth) < 0.01 &&
            Math.abs(dimensions.height - t.height) < 0.01;
          return (
            <button
              key={t.label}
              type="button"
              className={`${pill} ${active ? pillActive : ''}`}
              onClick={() => setDimensions({ width: t.width, depth: t.depth, height: t.height })}
            >
              {t.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SceneCanvas() {
  const select = useRoomoraStore((s) => s.select);
  const [wallVisibility, setWallVisibility] = useState<WallVisibilityMode>('open');
  // TASK034: registry of editor-only scene objects (selection boxes and
  // gizmos, registered by FurnitureInstance while selected). PNG export
  // hides them synchronously around the capture via the bridge.
  const overlayObjectsRef = useRef<Set<THREE.Object3D>>(new Set());

  useEffect(() => {
    canvasBridge.setOverlaysVisible = (visible) => {
      overlayObjectsRef.current.forEach((o) => {
        o.visible = visible;
      });
    };
    return () => {
      canvasBridge.setOverlaysVisible = null;
    };
  }, []);

  // The bridge registration (onCreated below) must not outlive this canvas:
  // on unmount (e.g. switching to schematic) clear it so export honestly
  // reports "engine unavailable" instead of capturing a disposed canvas.
  useEffect(
    () => () => {
      canvasBridge.renderer = null;
      canvasBridge.renderFrame = null;
      canvasBridge.setOverlaysVisible = null;
    },
    [],
  );

  return (
    <div className="relative h-full w-full overflow-hidden bg-canvas">
      <Canvas
        shadows
        dpr={[1, 2]}
        performance={{ min: 0.5 }}
        camera={{ position: [5.4, 4.6, 6.4], fov: 46, near: 0.1, far: 80 }}
        gl={{ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => select(null)}
        onCreated={({ gl }) => {
          canvasBridge.renderer = gl;
        }}
      >
        <SceneBackground />
        <Suspense fallback={null}>
          <LightingRig />
          {/* display ground */}
          <mesh position={[0, -0.17, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[16, 48]} />
            <meshStandardMaterial color="#1c2434" roughness={1} />
          </mesh>
          <RoomShellConnected wallVisibility={wallVisibility} />
          <FurnitureLayerConnected overlayObjects={overlayObjectsRef.current} />
        </Suspense>
        <CameraControls />
        <CameraBridge />
      </Canvas>

      {/* hint chip */}
      <div className="pointer-events-none absolute right-3 top-3 z-20 hidden items-center gap-2 md:flex rounded-full border border-line bg-surface/80 px-3 py-1.5 text-[11px] text-inkWarm-secondary backdrop-blur">
        <MousePointer2 size={13} className="text-accent" />
        <span>روی مبلمان کلیک کنید؛ با کشیدن جابه‌جا می‌شود • فضای خالی = حذف انتخاب</span>
      </div>

      <StatsChip />
      <ViewportControls wallVisibility={wallVisibility} onWallVisibilityChange={setWallVisibility} />
      <SelectedToolbar />
    </div>
  );
}
