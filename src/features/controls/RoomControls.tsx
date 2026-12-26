import {
  RotateCcw,
  Camera,
  Download,
  Trash2,
  Save,
  FolderOpen,
  Plus,
  Sun,
  Moon,
  Sunset,
} from 'lucide-react';
import { useRoomStore } from '../../store/roomStore';
import { ROOM_PRESETS, DIMENSION_LIMITS } from '../room/presets';
import { FURNITURE_CATALOG } from '../room/furnitureCatalog';
import type { LightingPresetId } from '../../types/room';

const LIGHTING_OPTIONS: { id: LightingPresetId; label: string; icon: typeof Sun }[] = [
  { id: 'day', label: 'روز', icon: Sun },
  { id: 'sunset', label: 'غروب', icon: Sunset },
  { id: 'night', label: 'شب', icon: Moon },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-white/80 backdrop-blur p-3 shadow-sm border border-black/5">
      <h3 className="mb-2 text-sm font-bold text-brand-900">{title}</h3>
      {children}
    </div>
  );
}

function NumberSlider({
  label, labelFa, value, min, max, step, onChange,
}: {
  label: string; labelFa: string; value: number; min: number; max: number; step: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="flex flex-col gap-1 mb-2">
      <span className="flex justify-between text-xs text-brand-700">
        <span>{labelFa}</span>
        <span className="font-mono">{value.toFixed(2)} متر</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-brand-600"
      />
    </label>
  );
}

export function RoomControls() {
  const {
    presetId, dimensions, materials, lighting,
    setPreset, setDimensions, setMaterials, setLighting,
    addFurniture, removeFurniture, selectedFurnitureId, furniture,
    requestCameraReset, requestExport, saveProject, loadProject, resetProject, lastSavedAt,
  } = useRoomStore();

  const selected = furniture.find((f) => f.id === selectedFurnitureId) ?? null;

  return (
    <aside className="h-full w-full overflow-y-auto p-3 space-y-3 bg-brand-50/60">
      <Section title="پیش‌فرض اتاق">
        <div className="grid grid-cols-2 gap-2">
          {ROOM_PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPreset(p.id)}
              className={`rounded-lg px-2 py-2 text-xs font-medium border transition ${
                presetId === p.id
                  ? 'bg-brand-600 text-white border-brand-600'
                  : 'bg-white text-brand-900 border-black/10 hover:border-brand-500'
              }`}
            >
              {p.labelFa}
            </button>
          ))}
        </div>
      </Section>

      <Section title="ابعاد اتاق">
        <NumberSlider label="width" labelFa="عرض (X)" value={dimensions.width} {...DIMENSION_LIMITS.width} onChange={(v) => setDimensions({ width: v })} />
        <NumberSlider label="depth" labelFa="عمق (Z)" value={dimensions.depth} {...DIMENSION_LIMITS.depth} onChange={(v) => setDimensions({ depth: v })} />
        <NumberSlider label="height" labelFa="ارتفاع (Y)" value={dimensions.height} {...DIMENSION_LIMITS.height} onChange={(v) => setDimensions({ height: v })} />
      </Section>

      <Section title="دیوارها و کف">
        <label className="flex items-center justify-between text-xs text-brand-700 mb-2">
          <span>رنگ دیوار</span>
          <input type="color" value={materials.wallColor} onChange={(e) => setMaterials({ wallColor: e.target.value })} className="h-7 w-10 rounded border" />
        </label>
        <NumberSlider label="wallRoughness" labelFa="زبری دیوار" value={materials.wallRoughness} min={0} max={1} step={0.05} onChange={(v) => setMaterials({ wallRoughness: v })} />

        <label className="flex items-center justify-between text-xs text-brand-700 mb-2">
          <span>رنگ کف</span>
          <input type="color" value={materials.floorColor} onChange={(e) => setMaterials({ floorColor: e.target.value })} className="h-7 w-10 rounded border" />
        </label>
        <div className="grid grid-cols-2 gap-2 mb-2">
          {(['wood', 'tile', 'carpet', 'stone'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMaterials({ floorMaterial: m })}
              className={`rounded-lg px-2 py-1.5 text-xs border ${
                materials.floorMaterial === m ? 'bg-brand-600 text-white border-brand-600' : 'bg-white border-black/10'
              }`}
            >
              {m === 'wood' ? 'چوب' : m === 'tile' ? 'کاشی' : m === 'carpet' ? 'فرش' : 'سنگ'}
            </button>
          ))}
        </div>
        <NumberSlider label="floorRoughness" labelFa="زبری کف" value={materials.floorRoughness} min={0} max={1} step={0.05} onChange={(v) => setMaterials({ floorRoughness: v })} />

        <label className="flex items-center gap-2 text-xs text-brand-700 mt-2">
          <input type="checkbox" checked={materials.ceilingVisible} onChange={(e) => setMaterials({ ceilingVisible: e.target.checked })} className="accent-brand-600" />
          نمایش سقف
        </label>
      </Section>

      <Section title="نورپردازی">
        <div className="grid grid-cols-3 gap-2">
          {LIGHTING_OPTIONS.map((o) => {
            const Icon = o.icon;
            return (
              <button
                key={o.id}
                onClick={() => setLighting(o.id)}
                className={`flex flex-col items-center gap-1 rounded-lg py-2 text-xs border ${
                  lighting === o.id ? 'bg-brand-600 text-white border-brand-600' : 'bg-white border-black/10'
                }`}
              >
                <Icon size={16} />
                {o.label}
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="افزودن مبلمان">
        <div className="grid grid-cols-2 gap-2">
          {FURNITURE_CATALOG.map((f) => (
            <button
              key={f.type}
              onClick={() => addFurniture(f.type)}
              className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs bg-white border border-black/10 hover:border-brand-500 transition"
            >
              <Plus size={14} /> {f.labelFa}
            </button>
          ))}
        </div>
      </Section>

      {selected && (
        <Section title="مبلمان انتخاب‌شده">
          <label className="flex items-center justify-between text-xs text-brand-700 mb-2">
            <span>رنگ</span>
            <input type="color" value={selected.color} onChange={(e) => useRoomStore.getState().updateFurniture(selected.id, { color: e.target.value })} className="h-7 w-10 rounded border" />
          </label>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs text-brand-700">چرخش</span>
            <input
              type="range" min={0} max={Math.PI * 2} step={Math.PI / 12}
              value={selected.rotationY}
              onChange={(e) => useRoomStore.getState().updateFurniture(selected.id, { rotationY: parseFloat(e.target.value) })}
              className="flex-1 accent-brand-600"
            />
          </div>
          <button
            onClick={() => removeFurniture(selected.id)}
            className="flex w-full items-center justify-center gap-1 rounded-lg bg-red-600 px-2 py-1.5 text-xs text-white hover:bg-red-700"
          >
            <Trash2 size={14} /> حذف مبلمان
          </button>
        </Section>
      )}

      <Section title="عملیات">
        <div className="grid grid-cols-2 gap-2">
          <button onClick={requestCameraReset} className="flex items-center justify-center gap-1 rounded-lg bg-white px-2 py-2 text-xs border border-black/10 hover:border-brand-500"><Camera size={14} /> بازنشانی دوربین</button>
          <button onClick={requestExport} className="flex items-center justify-center gap-1 rounded-lg bg-white px-2 py-2 text-xs border border-black/10 hover:border-brand-500"><Download size={14} /> خروجی تصویر</button>
          <button onClick={saveProject} className="flex items-center justify-center gap-1 rounded-lg bg-brand-600 px-2 py-2 text-xs text-white hover:bg-brand-700"><Save size={14} /> ذخیره</button>
          <button onClick={() => loadProject()} className="flex items-center justify-center gap-1 rounded-lg bg-white px-2 py-2 text-xs border border-black/10 hover:border-brand-500"><FolderOpen size={14} /> بازیابی</button>
        </div>
        <button onClick={resetProject} className="mt-2 flex w-full items-center justify-center gap-1 rounded-lg bg-white px-2 py-2 text-xs border border-black/10 hover:border-red-400 text-red-600"><RotateCcw size={14} /> بازنشانی کامل</button>
        {lastSavedAt && <p className="mt-2 text-center text-[10px] text-brand-700">آخرین ذخیره: {new Date(lastSavedAt).toLocaleTimeString('fa-IR')}</p>}
      </Section>
    </aside>
  );
}
