import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Room } from './Room';
import { FurnitureItem } from './FurnitureModel';
import { LightingRig } from './LightingRig';
import { registerSceneExporter } from '../../lib/exportBridge';
import { useRoomStore } from '../../store/useRoomStore';
import { getLightingPreset } from '../../data/lighting';
import { SelectedItemCard } from '../panels/SelectedItemCard';
import { LIGHTING_PRESETS } from '../../data/lighting';
import { faMeters, faNumber } from '../../lib/fa';
import { Lamp, Moon, Move3d, Sun, Sunset, Sparkles } from 'lucide-react';
import type { LightingPresetId } from '../../types';

function ExporterRegistrar() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    registerSceneExporter(() => {
      gl.render(scene, camera);
      return gl.domElement.toDataURL('image/png');
    });
    return () => registerSceneExporter(null);
  }, [gl, scene, camera]);
  return null;
}

interface ResettableControls {
  saveState: () => void;
  reset: () => void;
}

function CameraResetter() {
  const nonce = useRoomStore((s) => s.resetViewNonce);
  const controls = useThree((s) => s.controls) as ResettableControls | null;
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      controls?.saveState();
      return;
    }
    if (nonce > 0) controls?.reset();
  }, [nonce, controls]);
  return null;
}

const LIGHT_ICONS: Record<LightingPresetId, typeof Sun> = {
  day: Sun,
  bright: Sparkles,
  evening: Sunset,
  night: Moon,
};

export function Viewport() {
  const items = useRoomStore((s) => s.items);
  const room = useRoomStore((s) => s.room);
  const draggingUid = useRoomStore((s) => s.draggingUid);
  const selectedUid = useRoomStore((s) => s.selectedUid);
  const setDragging = useRoomStore((s) => s.setDragging);
  const setRoom = useRoomStore((s) => s.setRoom);
  const preset = getLightingPreset(room.lighting);
  const lit = preset.lampGlow;

  useEffect(() => {
    const endDrag = () => setDragging(null);
    window.addEventListener('pointerup', endDrag);
    return () => window.removeEventListener('pointerup', endDrag);
  }, [setDragging]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-sand-200">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [6.2, 5.2, 7.2], fov: 42, near: 0.1, far: 100 }}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        onPointerUp={() => setDragging(null)}
        onPointerMissed={() => {
          // کلیک روی فضای خالی انتخاب را لغو می‌کند (فقط اگر در حال کشیدن نیستیم)
          if (!useRoomStore.getState().draggingUid) useRoomStore.getState().select(null);
        }}
      >
        <color attach="background" args={[preset.background]} />
        <Suspense fallback={null}>
          <Room />
          {items.map((item) => (
            <FurnitureItem
              key={item.uid}
              item={item}
              selected={item.uid === selectedUid}
              lit={lit}
            />
          ))}
          <LightingRig />
        </Suspense>
        <OrbitControls
          makeDefault
          enabled={!draggingUid}
          target={[0, 0.4, 0]}
          maxPolarAngle={Math.PI / 2.05}
          minDistance={3}
          maxDistance={20}
          enableDamping
          dampingFactor={0.12}
        />
        <ExporterRegistrar />
        <CameraResetter />
      </Canvas>

      {/* برچسب ابعاد و راهنما */}
      <div className="pointer-events-none absolute right-3 top-3 flex flex-col items-start gap-2">
        <span className="rounded-full bg-white/85 px-3 py-1.5 text-xs font-medium text-stone-700 shadow-card backdrop-blur">
          اتاق {faNumber(room.width)} × {faNumber(room.depth)} متر · ارتفاع {faNumber(room.height)} متر
        </span>
        <span className="hidden items-center gap-1.5 rounded-full bg-white/75 px-3 py-1.5 text-[11px] text-stone-600 shadow-card backdrop-blur sm:flex">
          <Move3d className="h-3.5 w-3.5 text-brand-600" />
          بکشید و جابه‌جا کنید · با موس بچرخانید · {faMeters(0.1)} با کلیدهای جهت‌دار
        </span>
      </div>

      {/* نورپردازی سریع */}
      <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-2xl bg-white/85 p-1.5 shadow-panel backdrop-blur">
        {LIGHTING_PRESETS.map((p) => {
          const Icon = LIGHT_ICONS[p.id] ?? Lamp;
          const active = room.lighting === p.id;
          return (
            <button
              key={p.id}
              type="button"
              title={p.labelFa}
              onClick={() => setRoom({ lighting: p.id })}
              className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs transition ${
                active ? 'bg-brand-600 text-white shadow' : 'text-stone-600 hover:bg-sand-100'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="hidden md:inline">{p.labelFa}</span>
            </button>
          );
        })}
      </div>

      <SelectedItemCard />
    </div>
  );
}
