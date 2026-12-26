import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useThree, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls, TransformControls } from '@react-three/drei';
import * as THREE from 'three';
import { useRoomoraStore } from '@/store/useRoomoraStore';
import type { FurnitureItem } from '@/store/types';
import { lightingPreset } from '@/data/presets';
import { FURNITURE } from '@/data/furniture';
import { RoomShell } from './RoomShell';
import { FurnitureModel } from './FurnitureModel';
import { canvasBridge } from './canvasBridge';
import { clamp, faDigits } from '@/lib/utils';
import {
  Copy,
  MousePointer2,
  Move,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Scaling,
  Trash2,
} from 'lucide-react';

/** Registers camera reset + renderer into the bridge for header actions. */
function CameraBridge() {
  const controls = useThree((s) => s.controls) as unknown as { reset: () => void; saveState: () => void } | null;
  useEffect(() => {
    if (!controls) return;
    controls.saveState();
    canvasBridge.resetView = () => controls.reset();
    return () => {
      canvasBridge.resetView = null;
    };
  }, [controls]);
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

function FurnitureInstance({ item }: { item: FurnitureItem }) {
  const selected = useRoomoraStore((s) => s.selectedId === item.id);
  const select = useRoomoraStore((s) => s.select);
  const updateItem = useRoomoraStore((s) => s.updateItem);
  const transformMode = useRoomoraStore((s) => s.transformMode);
  const setDragging = useRoomoraStore((s) => s.setDragging);
  const dims = useRoomoraStore((s) => s.project.dimensions);
  // Callback-ref state so TransformControls can attach to the live group node.
  const [groupNode, setGroupNode] = useState<THREE.Group | null>(null);
  // drei TransformControls instance — intentionally untyped: we only read
  // `.axis` (hovered handle) to let the gizmo win over body-dragging.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const controlsRef = useRef<any>(null);
  const dragRef = useRef({ active: false, offX: 0, offZ: 0, planeY: 0 });

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    select(item.id);
  };

  // Direct body-drag (selected item, translate mode only): drag along the
  // floor plane through the item origin. Gizmo handles take precedence.
  const planePoint = (e: ThreeEvent<PointerEvent>) => {
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -dragRef.current.planeY);
    const pt = new THREE.Vector3();
    return e.ray.intersectPlane(plane, pt) ? pt : null;
  };

  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (!selected) {
      select(item.id);
      return;
    }
    if (transformMode !== 'translate') return;
    if (controlsRef.current?.axis) return; // gizmo handle hovered — let it drag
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
    updateItem(item.id, {
      position: [pt.x + dragRef.current.offX, item.position[1], pt.z + dragRef.current.offZ],
    });
  };

  const onPointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setDragging(false);
    (e.target as unknown as { releasePointerCapture?: (id: number) => void }).releasePointerCapture?.(e.pointerId);
  };

  const onObjectChange = () => {
    const g = groupNode;
    if (!g) return;
    const patch: Partial<FurnitureItem> = {};
    if (transformMode === 'translate') {
      const def = FURNITURE[item.type];
      const m = Math.max(def.size[0], def.size[2]) * 0.4;
      patch.position = [
        clamp(g.position.x, -dims.width / 2 + m, dims.width / 2 - m),
        Math.max(0, g.position.y),
        clamp(g.position.z, -dims.depth / 2 + m, dims.depth / 2 - m),
      ];
    } else if (transformMode === 'rotate') {
      patch.rotationY = g.rotation.y;
    } else {
      patch.scale = clamp(g.scale.x, 0.5, 1.9);
    }
    updateItem(item.id, patch);
  };

  const def = FURNITURE[item.type];
  const selBox: [number, number, number] = [
    def.size[0] * item.scale + 0.14,
    def.size[1] * item.scale + 0.14,
    def.size[2] * item.scale + 0.14,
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
        <mesh position={[0, selBox[1] / 2 - 0.02, 0]}>
          <boxGeometry args={selBox} />
          <meshBasicMaterial color="#fb923c" wireframe transparent opacity={0.55} />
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
          size={1.05}
          onObjectChange={onObjectChange}
          onMouseDown={() => setDragging(true)}
          onMouseUp={() => setDragging(false)}
        />
      )}
    </>
  );
}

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

  const btn =
    'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10';
  const active = 'bg-orange-500/90 text-white hover:bg-orange-500';

  return (
    <div
      dir="rtl"
      className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-white/10 bg-ink-800/90 px-2.5 py-2 shadow-panel backdrop-blur"
    >
      <span className="px-1.5 text-xs font-semibold text-orange-300">{label}</span>
      <span className="mx-1 h-5 w-px bg-white/10" />
      <button type="button" className={`${btn} ${mode === 'translate' ? active : ''}`} onClick={() => setMode('translate')} title="جابه‌جایی">
        <Move size={15} /> جابه‌جایی
      </button>
      <button type="button" className={`${btn} ${mode === 'rotate' ? active : ''}`} onClick={() => setMode('rotate')} title="چرخش">
        <RefreshCw size={15} /> چرخش
      </button>
      <button type="button" className={`${btn} ${mode === 'scale' ? active : ''}`} onClick={() => setMode('scale')} title="تغییر اندازه">
        <Scaling size={15} /> اندازه
      </button>
      <span className="mx-1 h-5 w-px bg-white/10" />
      <button type="button" className={btn} onClick={() => rotateBy(-15)} title="چرخش ۱۵ درجه خلاف جهت عقربه‌ها">
        <RotateCcw size={15} />
      </button>
      <button type="button" className={btn} onClick={() => rotateBy(15)} title="چرخش ۱۵ درجه">
        <RotateCw size={15} />
      </button>
      <button type="button" className={btn} onClick={() => duplicateItem(item.id)} title="تکثیر">
        <Copy size={15} /> تکثیر
      </button>
      <button
        type="button"
        className={`${btn} text-red-300 hover:bg-red-500/20`}
        onClick={() => removeItem(item.id)}
        title="حذف"
      >
        <Trash2 size={15} /> حذف
      </button>
    </div>
  );
}

export function SceneCanvas() {
  const project = useRoomoraStore((s) => s.project);
  const select = useRoomoraStore((s) => s.select);
  const dragging = useRoomoraStore((s) => s.dragging);
  const preset = lightingPreset(project.lighting);
  const count = project.furniture.length;

  return (
    <div className="relative h-full w-full overflow-hidden bg-ink-900">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [5.4, 4.6, 6.4], fov: 46, near: 0.1, far: 80 }}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
        onPointerMissed={() => select(null)}
        onCreated={({ gl }) => {
          canvasBridge.renderer = gl;
        }}
      >
        <color attach="background" args={[preset.background]} />
        <fog attach="fog" args={[preset.background, 16, 34]} />
        <Suspense fallback={null}>
          <LightingRig />
          {/* display ground */}
          <mesh position={[0, -0.17, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[16, 48]} />
            <meshStandardMaterial color="#1c2434" roughness={1} />
          </mesh>
          <RoomShell
            dimensions={project.dimensions}
            wall={project.wall}
            floor={project.floor}
            curtain={project.curtain}
            bathroom={project.bathroom}
            background={preset.background}
          />
          {project.furniture.map((item) => (
            <FurnitureInstance key={item.id} item={item} />
          ))}
        </Suspense>
        <OrbitControls
          makeDefault
          target={[0, 0.7, 0]}
          enableDamping
          dampingFactor={0.08}
          minDistance={2}
          maxDistance={18}
          maxPolarAngle={Math.PI / 2.05}
          enabled={!dragging}
        />
        <CameraBridge />
      </Canvas>

      {/* hint chip */}
      <div className="pointer-events-none absolute right-3 top-3 z-20 hidden items-center gap-2 md:flex rounded-full border border-white/10 bg-ink-800/80 px-3 py-1.5 text-[11px] text-slate-300 backdrop-blur">
        <MousePointer2 size={13} className="text-orange-300" />
        <span>روی مبلمان کلیک کنید؛ با کشیدن جابه‌جا می‌شود • فضای خالی = حذف انتخاب</span>
      </div>

      {/* stats chip */}
      <div className="pointer-events-none absolute left-3 top-3 z-20 rounded-full border border-white/10 bg-ink-800/80 px-3 py-1.5 text-[11px] text-slate-300 backdrop-blur">
        {`${faDigits(count)} جزء • ${faDigits(project.dimensions.width.toFixed(1))}×${faDigits(project.dimensions.depth.toFixed(1))} متر`}
      </div>

      <SelectedToolbar />
    </div>
  );
}
