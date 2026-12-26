// Inspector — unified selected-object editor (Task 021).
//
// ONE content component for every viewport mode and placement: it reads
// the canonical selection (`selectedId` + item) and writes ONLY through
// canonical store actions (`updateItem` — which clamps inside the room —
// `duplicateItem`, `removeItem`, `select`). Where it appears is decided
// by InspectorSlot (see ./InspectorSlot.tsx); moving the card later is a
// placement-only change in that wrapper, never a logic change here.
//
// Supersedes the three former surfaces (fixed left aside
// SelectedObjectPanel, schematic-only FurnitureInspectorBar, and the
// duplicate edit section in the furniture tab) — all of which now funnel
// into this single card. The 3D gizmo toolbar in SceneCanvas is untouched
// (spatial handles); this card is the precise numeric editor.
//
// Type-specific rows are limited to what the canonical contract actually
// supports: catalog label/category/size display for every type, the
// wardrobe CC BY 4.0 credit, and the shared position/rotation/scale/color
// fields every FurnitureItem carries. No fake fields.
import { Copy, Trash2, X } from 'lucide-react';
import { useRoomoraStore } from '@/store/useRoomoraStore';
import { useSelectedItem } from '@/store/selectors';
import { FURNITURE, FURNITURE_CATEGORIES } from '@/data/furniture';
import { FURNITURE_ICONS } from '@/components/panels/FurniturePanel';
import { Button, IconButton, Slider } from '@/components/ui';
import {
  displayColor,
  normalizeDeg,
  shellEditToPatch,
  toShellFurnitureItem,
} from '@/integration/mohUiAdapter';
import { faNum } from '@/lib/utils';
import { WardrobeCredit } from '../WardrobeCredit';

function GroupTitle({ children }: { children: string }) {
  return <h4 className="mb-2 text-xs font-bold text-inkWarm">{children}</h4>;
}

export function Inspector() {
  const item = useSelectedItem();
  const dims = useRoomoraStore((s) => s.project.dimensions);
  const select = useRoomoraStore((s) => s.select);
  const updateItem = useRoomoraStore((s) => s.updateItem);
  const duplicateItem = useRoomoraStore((s) => s.duplicateItem);
  const removeItem = useRoomoraStore((s) => s.removeItem);

  if (!item) return null;

  const def = FURNITURE[item.type];
  const shell = toShellFurnitureItem(item);
  const categoryLabel = FURNITURE_CATEGORIES.find((c) => c.id === def.category)?.label ?? def.category;
  const rotation360 = ((shell.rotationDeg % 360) + 360) % 360;

  const rotateTo = (deg: number) =>
    updateItem(item.id, shellEditToPatch(item, { rotationDeg: normalizeDeg(deg) }));

  return (
    <section
      role="region"
      aria-label="مشخصات شیء انتخاب‌شده"
      className="animate-fade-up max-h-[52vh] w-full overflow-y-auto scroll-thin rounded-2xl border border-line bg-white p-4 shadow-warm-md sm:max-h-[72vh]"
    >
      {/* Header: identity + selection status (visible ⇒ something selected) */}
      <div className="mb-3 flex items-start gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
          {FURNITURE_ICONS[item.type]}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-bold text-inkWarm">{def.label}</h3>
          <p className="mt-0.5 text-[11px] text-inkWarm-secondary">
            {categoryLabel} · ابعاد {faNum(def.size[0], 1)}×{faNum(def.size[2], 1)} متر
          </p>
        </div>
        <IconButton label="لغو انتخاب" size="sm" onClick={() => select(null)}>
          <X className="h-4 w-4" />
        </IconButton>
      </div>

      <div className="space-y-4">
        {/* Position (canonical ranges; store clamps exact footprint) */}
        <div>
          <GroupTitle>موقعیت</GroupTitle>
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
        </div>

        {/* Rotation: precise slider + quick chips (agent-4 card pattern) */}
        <div>
          <GroupTitle>چرخش</GroupTitle>
          <Slider
            label="زاویه چرخش"
            value={rotation360}
            valueLabel={`${faNum(normalizeDeg(rotation360), 0)} درجه`}
            min={0}
            max={360}
            step={5}
            onChange={(v) => updateItem(item.id, shellEditToPatch(item, { rotationDeg: v }))}
          />
          <div className="mt-1 flex gap-1.5">
            {[
              { label: '‎−۱۵°', apply: () => rotateTo(shell.rotationDeg - 15) },
              { label: '+۱۵°', apply: () => rotateTo(shell.rotationDeg + 15) },
              { label: '+۴۵°', apply: () => rotateTo(shell.rotationDeg + 45) },
              { label: '۹۰°', apply: () => rotateTo(90) },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={chip.apply}
                className="flex-1 rounded-lg bg-surface-subtle px-2 py-1.5 text-[11px] font-semibold text-inkWarm-secondary transition hover:bg-accent-soft hover:text-accent"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scale (canonical clamp 0.5–1.9, Task 015) */}
        <div>
          <GroupTitle>اندازه</GroupTitle>
          <Slider
            label="مقیاس"
            value={item.scale}
            valueLabel={faNum(item.scale, 2)}
            min={0.5}
            max={1.9}
            step={0.05}
            onChange={(v) => updateItem(item.id, shellEditToPatch(item, { scale: v }))}
          />
        </div>

        {/* Color (canonical per-item override; catalog default otherwise) */}
        <div>
          <GroupTitle>رنگ و پوشش</GroupTitle>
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
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-1">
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
    </section>
  );
}
