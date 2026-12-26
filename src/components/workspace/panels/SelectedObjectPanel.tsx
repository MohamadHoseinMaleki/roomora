// SelectedObjectPanel — inspector for the selected furniture item.
// Canonical counterpart of moh's inspector panel (Task 011), wired to the
// canonical store in Task 019 (S5). Slider ranges mirror the canonical
// FurniturePanel exactly; every edit goes through mohUiAdapter patches
// into updateItem (the store clamps position/scale inside the room).
import { Copy, MousePointerClick, PaintRoller, Trash2 } from 'lucide-react';
import { useRoomoraStore } from '@/store/useRoomoraStore';
import { FURNITURE } from '@/data/furniture';
import { Button, EmptyState, Section, Slider } from '@/components/ui';
import {
  displayColor,
  normalizeDeg,
  radToDeg,
  shellEditToPatch,
  toShellFurnitureItem,
} from '@/integration/mohUiAdapter';
import { faNum } from '@/lib/utils';
import { WardrobeCredit } from '../WardrobeCredit';

export function SelectedObjectPanel() {
  const item = useRoomoraStore((s) => s.project.furniture.find((f) => f.id === s.selectedId) ?? null);
  const dims = useRoomoraStore((s) => s.project.dimensions);
  const updateItem = useRoomoraStore((s) => s.updateItem);
  const duplicateItem = useRoomoraStore((s) => s.duplicateItem);
  const removeItem = useRoomoraStore((s) => s.removeItem);

  if (!item) {
    return (
      <EmptyState
        compact
        icon={<MousePointerClick size={22} />}
        title="شیء انتخاب نشده است"
        description="برای ویرایش موقعیت، چرخش، مقیاس و رنگ، روی هر مورد در صحنه کلیک کنید."
      />
    );
  }

  const def = FURNITURE[item.type];
  const shell = toShellFurnitureItem(item);
  const rotation360 = ((radToDeg(item.rotationY) % 360) + 360) % 360;

  return (
    <div className="space-y-4">
      <Section title={`موقعیت: ${def.label}`} icon={<MousePointerClick size={16} />}>
        <Slider
          label="موقعیت افقی (چپ/راست)"
          value={item.position[0]}
          valueLabel={`${faNum(item.position[0], 2)} متر`}
          min={-dims.width / 2 + 0.3}
          max={dims.width / 2 - 0.3}
          step={0.05}
          onChange={(v) => updateItem(item.id, shellEditToPatch(item, { x: v }))}
        />
        <Slider
          label="موقعیت عمقی (جلو/عقب)"
          value={item.position[2]}
          valueLabel={`${faNum(item.position[2], 2)} متر`}
          min={-dims.depth / 2 + 0.3}
          max={dims.depth / 2 - 0.3}
          step={0.05}
          onChange={(v) => updateItem(item.id, shellEditToPatch(item, { z: v }))}
        />
        <p className="mt-1 text-[10px] text-inkWarm-muted">نسبت به مرکز اتاق (متر)</p>
      </Section>

      <Section title="چرخش و مقیاس" icon={<MousePointerClick size={16} />}>
        <Slider
          label="چرخش"
          value={rotation360}
          valueLabel={`${faNum(normalizeDeg(rotation360), 0)} درجه`}
          min={0}
          max={360}
          step={5}
          onChange={(v) => updateItem(item.id, shellEditToPatch(item, { rotationDeg: v }))}
        />
        <Slider
          label="اندازه"
          value={item.scale}
          valueLabel={faNum(item.scale, 2)}
          min={0.5}
          max={1.9}
          step={0.05}
          onChange={(v) => updateItem(item.id, shellEditToPatch(item, { scale: v }))}
        />
      </Section>

      <Section title="رنگ و پوشش" icon={<PaintRoller size={16} />}>
        <div className="flex items-center justify-between gap-2">
          <label
            className="relative h-9 w-14 overflow-hidden rounded-lg border border-line"
            title="انتخاب رنگ"
            style={{ backgroundColor: displayColor(shell) }}
          >
            <input
              type="color"
              value={displayColor(shell)}
              aria-label="انتخاب رنگ جزء"
              onChange={(e) => updateItem(item.id, { color: e.target.value })}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </label>
          <span className="text-xs text-inkWarm-secondary">
            {item.color ? 'رنگ سفارشی' : 'رنگ پیش‌فرض کاتالوگ'}
          </span>
          {item.color && (
            <button
              type="button"
              onClick={() => updateItem(item.id, { color: undefined })}
              className="text-[11px] font-medium text-accent hover:text-accent-hover"
            >
              بازنشانی رنگ
            </button>
          )}
        </div>
        {item.type === 'wardrobe' && (
          <div className="mt-3">
            <WardrobeCredit type={item.type} />
          </div>
        )}
      </Section>

      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          fullWidth
          iconStart={<Copy size={14} />}
          onClick={() => duplicateItem(item.id)}
        >
          تکثیر
        </Button>
        <Button
          variant="danger"
          size="sm"
          fullWidth
          iconStart={<Trash2 size={14} />}
          onClick={() => removeItem(item.id)}
        >
          حذف
        </Button>
      </div>
    </div>
  );
}
