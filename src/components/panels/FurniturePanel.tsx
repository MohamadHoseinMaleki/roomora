import type { ReactNode } from 'react';
import {
  Armchair,
  Bath,
  BedDouble,
  BookMarked,
  Box,
  Copy,
  DoorClosed,
  Droplets,
  Frame,
  Lamp,
  Layers,
  Leaf,
  Lightbulb,
  Monitor,
  MousePointerClick,
  Plus,
  Sofa,
  Table,
  Trash2,
  Tv,
  UtensilsCrossed,
} from 'lucide-react';
import { useRoomoraStore } from '@/store/useRoomoraStore';
import { useSelectedItem } from '@/store/selectors';
import { FURNITURE, FURNITURE_LIST, FURNITURE_CATEGORIES } from '@/data/furniture';
import { assetCatalogEntry } from '@/data/assetCatalogAdapter';
import type { FurnitureType } from '@/store/types';
import { faDigits, faNum } from '@/lib/utils';
import { Section, Slider } from '../ui';

export const FURNITURE_ICONS: Record<FurnitureType, ReactNode> = {
  sofa: <Sofa size={19} />,
  armchair: <Armchair size={19} />,
  pouf: <Box size={19} />,
  coffeeTable: <Table size={19} />,
  diningTable: <UtensilsCrossed size={19} />,
  diningChair: <Armchair size={19} />,
  bed: <BedDouble size={19} />,
  nightstand: <Box size={19} />,
  wardrobe: <DoorClosed size={19} />,
  bookshelf: <BookMarked size={19} />,
  tvStand: <Monitor size={19} />,
  tv: <Tv size={19} />,
  rug: <Layers size={19} />,
  floorLamp: <Lamp size={19} />,
  chandelier: <Lightbulb size={19} />,
  plant: <Leaf size={19} />,
  toilet: <Droplets size={19} />,
  sink: <Droplets size={19} />,
  bathtub: <Bath size={19} />,
  mirror: <Frame size={19} />,
};

function SelectedEditor() {
  const item = useSelectedItem();
  const dims = useRoomoraStore((s) => s.project.dimensions);
  const updateItem = useRoomoraStore((s) => s.updateItem);
  const removeItem = useRoomoraStore((s) => s.removeItem);
  const duplicateItem = useRoomoraStore((s) => s.duplicateItem);

  if (!item) {
    return (
      <Section title="ویرایش جزء انتخاب‌شده" icon={<MousePointerClick size={16} />}>
        <p className="text-xs leading-6 text-inkWarm-secondary">
          روی هر مبلمان در صحنه سه‌بعدی کلیک کنید تا انتخاب شود؛ سپس با دستگیره‌های روی صحنه آن را
          جابه‌جا یا بچرخانید، یا از نوار پایین صحنه حالت جابه‌جایی/چرخش/اندازه را عوض کنید.
        </p>
      </Section>
    );
  }

  const def = FURNITURE[item.type];
  const deg = ((item.rotationY * 180) / Math.PI) % 360;
  const degDisplay = deg < 0 ? deg + 360 : deg;

  return (
    <Section title={`ویرایش: ${def.label}`} icon={FURNITURE_ICONS[item.type]}>
      <Slider
        label="موقعیت افقی (چپ/راست)"
        value={item.position[0]}
        valueLabel={`${faNum(item.position[0], 2)} متر`}
        min={-dims.width / 2 + 0.3}
        max={dims.width / 2 - 0.3}
        step={0.05}
        onChange={(v) => updateItem(item.id, { position: [v, item.position[1], item.position[2]] })}
      />
      <Slider
        label="موقعیت عمقی (جلو/عقب)"
        value={item.position[2]}
        valueLabel={`${faNum(item.position[2], 2)} متر`}
        min={-dims.depth / 2 + 0.3}
        max={dims.depth / 2 - 0.3}
        step={0.05}
        onChange={(v) => updateItem(item.id, { position: [item.position[0], item.position[1], v] })}
      />
      <Slider
        label="چرخش"
        value={Math.round(degDisplay)}
        valueLabel={`${faNum(Math.round(degDisplay), 0)} درجه`}
        min={0}
        max={360}
        step={5}
        onChange={(v) => updateItem(item.id, { rotationY: (v * Math.PI) / 180 })}
      />
      <Slider
        label="اندازه"
        value={item.scale}
        valueLabel={faNum(item.scale, 2)}
        min={0.5}
        max={1.9}
        step={0.05}
        onChange={(v) => updateItem(item.id, { scale: v })}
      />
      <div className="mt-2 flex items-center justify-between rounded-xl bg-surface px-3 py-2.5">
        <span className="text-xs text-inkWarm-secondary">رنگ بدنه</span>
        <div className="flex items-center gap-2">
          <label className="relative h-8 w-12 overflow-hidden rounded-lg border border-line" title="انتخاب رنگ">
            <input
              type="color"
              className="absolute inset-0 h-full w-full cursor-pointer"
              value={item.color ?? def.color}
              onChange={(e) => updateItem(item.id, { color: e.target.value })}
            />
          </label>
          {item.color && (
            <button
              type="button"
              className="text-[11px] text-accent hover:text-accent"
              onClick={() => updateItem(item.id, { color: undefined })}
            >
              پیش‌فرض
            </button>
          )}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => duplicateItem(item.id)}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-surface-subtle py-2.5 text-xs font-semibold text-inkWarm transition hover:bg-surface-muted"
        >
          <Copy size={14} /> تکثیر
        </button>
        <button
          type="button"
          onClick={() => removeItem(item.id)}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-danger-soft py-2.5 text-xs font-semibold text-danger transition hover:bg-danger-soft"
        >
          <Trash2 size={14} /> حذف
        </button>
      </div>
    </Section>
  );
}

export function FurniturePanel() {
  const addFurniture = useRoomoraStore((s) => s.addFurniture);
  const kind = useRoomoraStore((s) => s.project.kind);
  const bathroomEnabled = useRoomoraStore((s) => s.project.bathroom.enabled);
  const count = useRoomoraStore((s) => s.project.furniture.length);

  const showBath = kind === 'bathroom' || bathroomEnabled;

  return (
    <div className="space-y-4">
      <SelectedEditor />

      <Section
        title="افزودن مبلمان"
        icon={<Plus size={16} />}
        hint={`هم‌اکنون ${faDigits(count)} جزء در صحنه است. روی هر مورد کلیک کنید تا به مرکز اتاق افزوده شود.`}
      >
        <div className="space-y-4">
          {FURNITURE_CATEGORIES.map((cat) => {
            const items = FURNITURE_LIST.filter(
              (f) => f.category === cat.id && (!f.bathroomOnly || showBath),
            );
            if (items.length === 0) return null;
            return (
              <div key={cat.id}>
                <h4 className="mb-2 text-xs font-bold text-inkWarm-secondary">{cat.label}</h4>
                <div className="grid grid-cols-3 gap-2">
                  {items.map((def) => {
                    // Licence surfacing (Task 016): GLB items show their model
                    // source; CC BY items carry the full required credit.
                    const model = assetCatalogEntry(def.type)?.model;
                    const modelHint =
                      model?.kind === 'gltf'
                        ? model.licenseAttribution
                          ? `مدل سه‌بعدی — ${model.licenseAttribution}`
                          : 'مدل سه‌بعدی (GLB)'
                        : 'مدل رویه‌ای';
                    return (
                    <button
                      key={def.type}
                      type="button"
                      onClick={() => addFurniture(def.type)}
                      className="group flex flex-col items-center gap-1 rounded-xl border border-line bg-surface px-1.5 py-2.5 transition hover:border-accent-border hover:bg-accent-soft"
                      title={`${def.label} — ${faNum(def.size[0], 1)}×${faNum(def.size[2], 1)} متر — ${modelHint}`}
                    >
                      <span className="text-inkWarm-secondary transition group-hover:text-accent">
                        {FURNITURE_ICONS[def.type]}
                      </span>
                      <span className="text-center text-[10px] font-medium leading-4 text-inkWarm">
                        {def.label}
                      </span>
                      <span className="tnum text-[9px] text-inkWarm-secondary">
                        {faNum(def.size[0], 1)}×{faNum(def.size[2], 1)}
                      </span>
                    </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
          {!showBath && (
            <p className="rounded-xl bg-surface px-3 py-2 text-[11px] leading-5 text-inkWarm-secondary">
              تجهیزات سرویس بهداشتی (توالت، روشویی، وان، آینه) در بخش «اتاق» با فعال‌سازی سرویس
              بهداشتی یا انتخاب نوع فضای «حمام» در دسترس قرار می‌گیرند.
            </p>
          )}
        </div>
      </Section>
    </div>
  );
}
