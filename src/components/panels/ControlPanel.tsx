import { useRef, useState } from 'react';
import type { ChangeEvent, ReactNode } from 'react';
import {
  Armchair,
  Bath,
  BedDouble,
  BookOpen,
  CircleDot,
  DoorClosed,
  Download,
  Droplets,
  Flower2,
  FolderOpen,
  Frame,
  Lamp,
  LampFloor,
  LayoutGrid,
  LayoutTemplate,
  Lightbulb,
  Monitor,
  Moon,
  PaintRoller,
  Plus,
  RockingChair,
  ShowerHead,
  Sofa,
  Sparkles,
  Sun,
  Sunset,
  Table,
  Trash2,
  Tv,
  Upload,
  UtensilsCrossed,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { CATEGORIES, CATALOG, CURTAIN_COLORS, WALL_COLORS } from '../../data/catalog';
import {
  BATHROOM_FIXTURE_FINISHES,
  BATHROOM_FLOOR_TILES,
  BATHROOM_LIGHTING_OPTIONS,
  BATHROOM_WALL_TILES,
  FLOORING_OPTIONS,
  WALLPAPER_OPTIONS,
  WALL_STRUCTURE_OPTIONS,
} from '../../data/materials';
import { ROOM_PRESETS } from '../../data/presets';
import { LIGHTING_PRESETS } from '../../data/lighting';
import { useRoomStore } from '../../store/useRoomStore';
import { faDate, faMeters, faNumber } from '../../lib/fa';
import type {
  FloorMaterialId,
  FurnitureInstance,
  FurnitureType,
  LightingPresetId,
  RoomConfig,
} from '../../types';

const TYPE_ICONS: Record<FurnitureType, LucideIcon> = {
  sofa: Sofa,
  armchair: Armchair,
  coffeeTable: Table,
  tvConsole: Tv,
  bookshelf: BookOpen,
  diningTable: UtensilsCrossed,
  chair: RockingChair,
  bed: BedDouble,
  wardrobe: DoorClosed,
  desk: Monitor,
  nightstand: Table,
  floorLamp: LampFloor,
  plant: Flower2,
  rug: LayoutGrid,
  toilet: CircleDot,
  bathtub: Bath,
  sink: Droplets,
  mirror: Frame,
  shower: ShowerHead,
  tv: Tv,
  tvStand: Monitor,
  tableLamp: Lamp,
  rugPlain: LayoutGrid,
  roundTable: Table,
  sideTable: Table,
  bathroomCabinet: Bath,
  mirrorWall: Frame,
};

const LIGHT_ICONS: Record<LightingPresetId, LucideIcon> = {
  day: Sun,
  bright: Sparkles,
  evening: Sunset,
  night: Moon,
};

type TabId = 'layout' | 'decor' | 'light' | 'projects';

const TABS: { id: TabId; labelFa: string; icon: LucideIcon }[] = [
  { id: 'layout', labelFa: 'چیدمان', icon: LayoutTemplate },
  { id: 'decor', labelFa: 'دیوار و کف', icon: PaintRoller },
  { id: 'light', labelFa: 'نورپردازی', icon: Lightbulb },
  { id: 'projects', labelFa: 'پروژه‌ها', icon: FolderOpen },
];

function SectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="mb-2 text-sm font-bold text-stone-800">{children}</h3>;
}

interface Swatch {
  hex: string;
  labelFa: string;
}

function SwatchGrid({
  colors,
  value,
  onPick,
  showLabels = false,
}: {
  colors: Swatch[];
  value: string;
  onPick: (hex: string) => void;
  showLabels?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {colors.map((c) => {
        const active = value.toLowerCase() === c.hex.toLowerCase();
        return (
          <button
            key={c.hex}
            type="button"
            title={c.labelFa}
            onClick={() => onPick(c.hex)}
            className="flex w-14 flex-col items-center gap-1"
          >
            <span
              className={`h-9 w-9 rounded-xl border-2 transition ${
                active ? 'scale-110 border-brand-600 shadow' : 'border-white shadow ring-1 ring-stone-200 hover:scale-105'
              }`}
              style={{ backgroundColor: c.hex }}
            />
            {showLabels ? (
              <span className={`text-center text-[10px] leading-4 ${active ? 'font-bold text-brand-700' : 'text-stone-500'}`}>
                {c.labelFa}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

interface TextureOption {
  id: string;
  labelFa: string;
  hex: string;
  texturePath: string;
}

/** کارت‌های کف‌پوش/کاشی با پیش‌نمایش بافت واقعی (Task 004) */
function TextureCards<T extends TextureOption>({
  options,
  activeId,
  onPick,
}: {
  options: T[];
  activeId: string;
  onPick: (option: T) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {options.map((opt) => {
        const active = activeId === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onPick(opt)}
            title={opt.labelFa}
            className={`rounded-xl border p-1.5 text-center transition ${
              active ? 'border-brand-500 bg-brand-50 shadow-sm' : 'border-sand-300 bg-white hover:border-brand-300'
            }`}
          >
            <img
              src={opt.texturePath}
              alt={opt.labelFa}
              loading="lazy"
              className={`mb-1.5 h-12 w-full rounded-lg object-cover ${active ? 'ring-2 ring-brand-500' : 'ring-1 ring-stone-200'}`}
            />
            <span className={`block text-[11px] leading-4 ${active ? 'font-bold text-brand-700' : 'text-stone-600'}`}>
              {opt.labelFa}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function ColorWell({ value, onPick, labelFa }: { value: string; onPick: (hex: string) => void; labelFa: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-xs text-stone-600">
      <input
        type="color"
        className="color-well h-9 w-11"
        value={value}
        onChange={(e) => onPick(e.target.value)}
        aria-label={labelFa}
      />
      {labelFa}
    </label>
  );
}

function OptionCards<T extends string>({
  options,
  value,
  onPick,
}: {
  options: { id: T; labelFa: string }[];
  value: T;
  onPick: (id: T) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onPick(opt.id)}
          className={`rounded-xl border px-3 py-2.5 text-right text-sm transition ${
            value === opt.id
              ? 'border-brand-500 bg-brand-50 font-bold text-brand-700 shadow-sm'
              : 'border-sand-300 bg-white text-stone-600 hover:bg-sand-100'
          }`}
        >
          {opt.labelFa}
        </button>
      ))}
    </div>
  );
}

function DimensionSlider({
  labelFa,
  value,
  min,
  max,
  step,
  onChange,
}: {
  labelFa: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="rounded-xl bg-white p-3 shadow-sm">
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="text-stone-600">{labelFa}</span>
        <span className="font-bold text-stone-800">{faMeters(value)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={labelFa}
      />
      <div className="mt-1 flex justify-between text-[11px] text-stone-400">
        <span>{faMeters(min)}</span>
        <span>{faMeters(max)}</span>
      </div>
    </div>
  );
}

const FLOOR_MATERIALS: { id: FloorMaterialId; labelFa: string }[] = [
  { id: 'wood', labelFa: 'چوب طبیعی' },
  { id: 'parquet', labelFa: 'پارکت بلوکی' },
  { id: 'tile', labelFa: 'کاشی' },
  { id: 'carpet', labelFa: 'موکت طرح‌دار' },
  { id: 'marble', labelFa: 'مرمر' },
];

function isRoomConfig(v: unknown): v is RoomConfig {
  if (typeof v !== 'object' || v === null) return false;
  const r = v as Record<string, unknown>;
  return (
    typeof r.width === 'number' &&
    typeof r.depth === 'number' &&
    typeof r.height === 'number' &&
    typeof r.wallColor === 'string' &&
    typeof r.floorColor === 'string' &&
    typeof r.curtainColor === 'string'
  );
}

export function ControlPanel() {
  const [tab, setTab] = useState<TabId>('layout');
  const [category, setCategory] = useState('همه');
  const [importError, setImportError] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const room = useRoomStore((s) => s.room);
  const items = useRoomStore((s) => s.items);
  const savedProjects = useRoomStore((s) => s.savedProjects);
  const setRoom = useRoomStore((s) => s.setRoom);
  const addItem = useRoomStore((s) => s.addItem);
  const applyPreset = useRoomStore((s) => s.applyPreset);
  const clearItems = useRoomStore((s) => s.clearItems);
  const saveProject = useRoomStore((s) => s.saveProject);
  const loadProject = useRoomStore((s) => s.loadProject);
  const loadProjectData = useRoomStore((s) => s.loadProjectData);
  const deleteProject = useRoomStore((s) => s.deleteProject);
  const setItemColor = useRoomStore((s) => s.setItemColor);
  const projectName = useRoomStore((s) => s.projectName);

  /** پرداخت حمام: اعمال رنگ روی همه نمونه‌های یک وسیله در صحنه */
  const applyFixtureFinish = (targetType: FurnitureType, hex: string) => {
    items
      .filter((it) => it.type === targetType)
      .forEach((it) => setItemColor(it.uid, hex));
  };

  const filteredCatalog = CATALOG.filter((c) => category === 'همه' || c.categoryFa === category);

  const handlePreset = (presetId: string) => {
    const preset = ROOM_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    if (items.length > 0 && room.layoutId !== presetId) {
      if (!window.confirm(`چیدمان «${preset.nameFa}» جایگزین چیدمان فعلی شود؟`)) return;
    }
    applyPreset(preset);
  };

  const handleClear = () => {
    if (!window.confirm('همه مبلمان از اتاق حذف شود؟')) return;
    clearItems();
  };

  const handleExportJson = () => {
    const payload = { app: 'roomora', version: 1, nameFa: projectName, room, items };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${projectName.trim() || 'roomora'}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!file) return;
    setImportError(false);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { room?: unknown; items?: unknown; nameFa?: unknown };
      if (!isRoomConfig(parsed.room) || !Array.isArray(parsed.items)) throw new Error('invalid');
      const validItems = parsed.items.filter(
        (it): it is FurnitureInstance =>
          typeof it === 'object' &&
          it !== null &&
          Array.isArray((it as FurnitureInstance).position) &&
          typeof (it as FurnitureInstance).catalogId === 'string',
      );
      loadProjectData(parsed.room, validItems, typeof parsed.nameFa === 'string' ? parsed.nameFa : undefined);
    } catch {
      setImportError(true);
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* زبانه‌ها */}
      <div className="grid grid-cols-4 gap-1 border-b border-sand-200 bg-sand-50 p-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-[11px] font-medium transition sm:text-xs ${
                active ? 'bg-brand-600 text-white shadow' : 'text-stone-500 hover:bg-sand-200'
              }`}
            >
              <Icon className="h-5 w-5" />
              {t.labelFa}
            </button>
          );
        })}
      </div>

      <div className="flex-1 space-y-7 overflow-y-auto p-4">
        {tab === 'layout' ? (
          <>
            <section>
              <SectionTitle>چیدمان‌های آماده ایرانی</SectionTitle>
              <div className="space-y-2">
                {ROOM_PRESETS.map((preset) => {
                  const active = room.layoutId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handlePreset(preset.id)}
                      className={`w-full rounded-2xl border p-3 text-right transition ${
                        active
                          ? 'border-brand-500 bg-brand-50 shadow-sm'
                          : 'border-sand-300 bg-white hover:border-brand-300 hover:bg-brand-50/50'
                      }`}
                    >
                      <span className="flex items-center justify-between">
                        <span className={`text-sm font-bold ${active ? 'text-brand-700' : 'text-stone-800'}`}>
                          {preset.nameFa}
                        </span>
                        <span className="text-[11px] text-stone-400">
                          {faNumber(preset.room.width)} × {faNumber(preset.room.depth)} متر
                        </span>
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-stone-500">{preset.descriptionFa}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section>
              <SectionTitle>ابعاد اتاق</SectionTitle>
              <div className="space-y-2">
                <DimensionSlider labelFa="عرض اتاق" value={room.width} min={3} max={9} step={0.5} onChange={(v) => setRoom({ width: v })} />
                <DimensionSlider labelFa="عمق اتاق" value={room.depth} min={2.5} max={8} step={0.5} onChange={(v) => setRoom({ depth: v })} />
                <DimensionSlider labelFa="ارتفاع سقف" value={room.height} min={2.4} max={3.6} step={0.1} onChange={(v) => setRoom({ height: Math.round(v * 10) / 10 })} />
              </div>
            </section>

            <section>
              <SectionTitle>افزودن مبلمان و وسایل</SectionTitle>
              <div className="mb-3 flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-3 py-1.5 text-xs transition ${
                      category === cat ? 'bg-stone-800 text-white' : 'bg-white text-stone-600 ring-1 ring-sand-300 hover:bg-sand-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {filteredCatalog.map((item) => {
                  const Icon = TYPE_ICONS[item.type] ?? Lamp;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => addItem(item.id)}
                      title={`${item.nameFa} — ${item.descriptionFa}`}
                      className="group relative rounded-2xl border border-sand-300 bg-white p-3 text-right shadow-sm transition hover:border-brand-400 hover:shadow-card"
                    >
                      <Plus className="absolute left-2 top-2 h-4 w-4 text-brand-500 opacity-0 transition group-hover:opacity-100" />
                      {item.thumbnailPath ? (
                        <img
                          src={item.thumbnailPath}
                          alt={item.nameFa}
                          loading="lazy"
                          className="mb-2 h-16 w-full rounded-xl bg-[#34344e] object-contain ring-1 ring-stone-200"
                        />
                      ) : (
                        <span className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-sand-100 text-stone-600 transition group-hover:bg-brand-50 group-hover:text-brand-600">
                          <Icon className="h-6 w-6" />
                        </span>
                      )}
                      <span className="block text-[13px] font-bold leading-5 text-stone-800">{item.nameFa}</span>
                      <span className="block text-[11px] text-stone-400">
                        {faMeters(item.size[0])} × {faMeters(item.size[1])}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-xs leading-5 text-stone-400">
                پس از افزودن، آیتم در مرکز اتاق ظاهر می‌شود؛ آن را با موس بکشید و از کارت انتخاب‌شده چرخش و رنگش را تغییر دهید.
              </p>
            </section>

            <section className="rounded-2xl border border-dashed border-red-200 bg-red-50/60 p-3">
              <button
                type="button"
                onClick={handleClear}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-3 py-2.5 text-sm font-medium text-red-700 ring-1 ring-red-200 transition hover:bg-red-100"
              >
                <Trash2 className="h-4 w-4" />
                حذف همه مبلمان ({faNumber(items.length)} آیتم)
              </button>
            </section>
          </>
        ) : null}

        {tab === 'decor' ? (
          <>
            <section>
              <SectionTitle>رنگ دیوار</SectionTitle>
              <SwatchGrid colors={WALL_COLORS} value={room.wallColor} onPick={(hex) => setRoom({ wallColor: hex })} showLabels />
              <div className="mt-3">
                <ColorWell labelFa="رنگ سفارشی دیوار" value={room.wallColor} onPick={(hex) => setRoom({ wallColor: hex })} />
              </div>
            </section>

            <section>
              <SectionTitle>جنس دیوار</SectionTitle>
              <OptionCards options={WALL_STRUCTURE_OPTIONS} value={room.wallMaterial} onPick={(id) => setRoom({ wallMaterial: id })} />
            </section>

            <section>
              <SectionTitle>کاغذدیواری</SectionTitle>
              <TextureCards
                options={WALLPAPER_OPTIONS}
                activeId={
                  WALLPAPER_OPTIONS.find(
                    (o) =>
                      o.material === room.wallMaterial &&
                      o.hex.toLowerCase() === room.wallColor.toLowerCase(),
                  )?.id ?? ''
                }
                onPick={(opt) => setRoom({ wallMaterial: opt.material, wallColor: opt.hex })}
              />
              <p className="mt-2 text-xs leading-5 text-stone-400">
                انتخاب طرح، جنس و رنگ زمینه کاغذدیواری را یکجا اعمال می‌کند.
              </p>
            </section>

            <section>
              <SectionTitle>کف‌پوش آماده</SectionTitle>
              <TextureCards
                options={FLOORING_OPTIONS}
                activeId={
                  FLOORING_OPTIONS.find(
                    (o) =>
                      o.material === room.floorMaterial &&
                      o.hex.toLowerCase() === room.floorColor.toLowerCase(),
                  )?.id ?? ''
                }
                onPick={(opt) => setRoom({ floorMaterial: opt.material, floorColor: opt.hex })}
              />
              <div className="mt-3">
                <ColorWell labelFa="رنگ سفارشی کف (با جنس فعلی)" value={room.floorColor} onPick={(hex) => setRoom({ floorColor: hex })} />
              </div>
            </section>

            <section>
              <SectionTitle>جنس کف (ترکیب سفارشی)</SectionTitle>
              <OptionCards options={FLOOR_MATERIALS} value={room.floorMaterial} onPick={(id) => setRoom({ floorMaterial: id })} />
            </section>

            <section>
              <SectionTitle>رنگ پرده</SectionTitle>
              <SwatchGrid colors={CURTAIN_COLORS} value={room.curtainColor} onPick={(hex) => setRoom({ curtainColor: hex })} showLabels />
              <div className="mt-3">
                <ColorWell labelFa="رنگ سفارشی پرده" value={room.curtainColor} onPick={(hex) => setRoom({ curtainColor: hex })} />
              </div>
              <p className="mt-2 text-xs leading-5 text-stone-400">
                پرده‌ها روی پنجره دیوار پشت قرار دارند. در چیدمان حمام، پرده نمایش داده نمی‌شود.
              </p>
            </section>

            {room.layoutId === 'bathroom' ? (
              <section className="space-y-5 rounded-2xl bg-teal-50 p-4 ring-1 ring-teal-100">
                <h3 className="text-sm font-bold text-teal-950">تنظیمات حمام</h3>

                <div>
                  <p className="mb-2 text-xs font-medium text-teal-900">کاشی کف حمام</p>
                  <TextureCards
                    options={BATHROOM_FLOOR_TILES}
                    activeId={BATHROOM_FLOOR_TILES.find((o) => o.hex.toLowerCase() === room.floorColor.toLowerCase())?.id ?? ''}
                    onPick={(opt) => setRoom({ floorMaterial: 'tile', floorColor: opt.hex })}
                  />
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium text-teal-900">کاشی دیوار حمام</p>
                  <TextureCards
                    options={BATHROOM_WALL_TILES}
                    activeId={BATHROOM_WALL_TILES.find((o) => o.hex.toLowerCase() === room.wallColor.toLowerCase())?.id ?? ''}
                    onPick={(opt) => setRoom({ wallMaterial: 'tile', wallColor: opt.hex })}
                  />
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium text-teal-900">پرداخت وسایل (روی همه نمونه‌های صحنه)</p>
                  <div className="space-y-3">
                    {BATHROOM_FIXTURE_FINISHES.map((finish) => {
                      const count = items.filter((it) => it.type === finish.targetType).length;
                      return (
                        <div key={finish.targetType} className="flex items-center justify-between gap-2">
                          <span className="text-xs text-teal-950">
                            {finish.labelFa}
                            {count === 0 ? <span className="text-teal-600"> (در صحنه نیست)</span> : null}
                          </span>
                          <span className="flex gap-1.5">
                            {finish.options.map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                title={opt.labelFa}
                                disabled={count === 0}
                                onClick={() => applyFixtureFinish(finish.targetType, opt.hex)}
                                className="h-7 w-7 rounded-full border-2 border-white shadow ring-1 ring-teal-200 transition hover:scale-110 disabled:cursor-not-allowed disabled:opacity-35"
                                style={{ backgroundColor: opt.hex }}
                              />
                            ))}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium text-teal-900">نور حمام</p>
                  <OptionCards
                    options={BATHROOM_LIGHTING_OPTIONS.map((o) => ({ id: o.id, labelFa: o.labelFa }))}
                    value={room.lighting}
                    onPick={(id) => setRoom({ lighting: id })}
                  />
                </div>

                <p className="text-[11px] leading-5 text-teal-800">
                  وان، توالت فرنگی، روشویی، آینه و کابین دوش را از دسته «حمام» در زبانه چیدمان اضافه یا جابه‌جا کنید.
                </p>
              </section>
            ) : null}
          </>
        ) : null}

        {tab === 'light' ? (
          <section>
            <SectionTitle>پیش‌تنظیم نور اتاق</SectionTitle>
            <div className="space-y-2">
              {LIGHTING_PRESETS.map((preset) => {
                const Icon = LIGHT_ICONS[preset.id] ?? Lamp;
                const active = room.lighting === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setRoom({ lighting: preset.id })}
                    className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-right transition ${
                      active ? 'border-brand-500 bg-brand-50 shadow-sm' : 'border-sand-300 bg-white hover:bg-sand-100'
                    }`}
                  >
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                        active ? 'bg-brand-600 text-white' : 'bg-sand-100 text-stone-600'
                      }`}
                    >
                      <Icon className="h-6 w-6" />
                    </span>
                    <span>
                      <span className={`block text-sm font-bold ${active ? 'text-brand-700' : 'text-stone-800'}`}>
                        {preset.labelFa}
                      </span>
                      <span className="block text-xs leading-5 text-stone-500">{preset.descriptionFa}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-xs leading-5 text-stone-400">
              در نور غروب و شب، چراغ‌های ایستاده خودشان روشن می‌شوند و نور گرمی به اطراف می‌دهند. رنگ شیشه پنجره
              هم با ساعت روز تغییر می‌کند.
            </p>
          </section>
        ) : null}

        {tab === 'projects' ? (
          <>
            <section>
              <SectionTitle>ذخیره و بازیابی</SectionTitle>
              <p className="mb-3 text-xs leading-5 text-stone-500">
                پروژه جاری به‌صورت خودکار در مرورگر ذخیره می‌شود. برای نگه‌داری چند نسخه، با دکمه زیر یک کپی نام‌دار
                بسازید و هر وقت خواستید از لیست برگردانید.
              </p>
              <button
                type="button"
                onClick={() => saveProject()}
                className="w-full rounded-xl bg-stone-800 px-3 py-2.5 text-sm font-medium text-white shadow transition hover:bg-stone-700"
              >
                ذخیره نسخه‌ای از پروژه «{projectName || 'بدون نام'}»
              </button>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-sand-300 bg-white px-3 py-2.5 text-sm text-stone-700 transition hover:bg-sand-100"
                >
                  <Download className="h-4 w-4" />
                  دانلود فایل پروژه
                </button>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-sand-300 bg-white px-3 py-2.5 text-sm text-stone-700 transition hover:bg-sand-100"
                >
                  <Upload className="h-4 w-4" />
                  بارگذاری فایل
                </button>
                <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={handleImport} />
              </div>
              {importError ? (
                <p className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700 ring-1 ring-red-100">
                  این فایل با قالب پروژه رومورا سازگار نیست.
                </p>
              ) : null}
            </section>

            <section>
              <SectionTitle>پروژه‌های ذخیره‌شده ({faNumber(savedProjects.length)})</SectionTitle>
              {savedProjects.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-sand-300 bg-white/70 p-4 text-center text-sm text-stone-400">
                  هنوز پروژه‌ای ذخیره نشده است.
                </div>
              ) : (
                <div className="space-y-2">
                  {savedProjects.map((project) => (
                    <div key={project.id} className="rounded-2xl border border-sand-300 bg-white p-3 shadow-sm">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-stone-800">{project.nameFa}</p>
                          <p className="text-[11px] text-stone-400">
                            {faDate(project.savedAt)} · {faNumber(project.items.length)} آیتم ·{' '}
                            {faNumber(project.room.width)} × {faNumber(project.room.depth)} متر
                          </p>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => loadProject(project.id)}
                            className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-brand-500"
                          >
                            بازکردن
                          </button>
                          <button
                            type="button"
                            title="حذف پروژه ذخیره‌شده"
                            onClick={() => {
                              if (window.confirm(`پروژه «${project.nameFa}» حذف شود؟`)) deleteProject(project.id);
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 transition hover:bg-red-100"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : null}
      </div>
    </div>
  );
}
