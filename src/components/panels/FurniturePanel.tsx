import type { ReactNode } from 'react';
import {
  Armchair,
  Bath,
  BedDouble,
  BookMarked,
  Box,
  DoorClosed,
  Droplets,
  Frame,
  Lamp,
  Layers,
  Leaf,
  Lightbulb,
  Monitor,
  Plus,
  Sofa,
  Table,
  Tv,
  UtensilsCrossed,
} from 'lucide-react';
import { useRoomoraStore } from '@/store/useRoomoraStore';
import { FURNITURE_LIST, FURNITURE_CATEGORIES } from '@/data/furniture';
import { assetCatalogEntry } from '@/data/assetCatalogAdapter';
import type { FurnitureType } from '@/store/types';
import { faDigits, faNum } from '@/lib/utils';
import { Section } from '../ui';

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

export function FurniturePanel() {
  const addFurniture = useRoomoraStore((s) => s.addFurniture);
  const kind = useRoomoraStore((s) => s.project.kind);
  const bathroomEnabled = useRoomoraStore((s) => s.project.bathroom.enabled);
  const count = useRoomoraStore((s) => s.project.furniture.length);

  const showBath = kind === 'bathroom' || bathroomEnabled;

  return (
    <div className="space-y-4">
      <Section
        title="افزودن مبلمان"
        icon={<Plus size={16} />}
        hint={`هم‌اکنون ${faDigits(count)} جزء در صحنه است. برای افزودن، روی هر مورد کلیک کنید؛ برای ویرایش، شیء را در صحنه انتخاب کنید تا کارت مشخصاتش باز شود.`}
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
