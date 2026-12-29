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
import { useState } from 'react';
import { ChevronDown, ChevronUp, Copy, RotateCw, Trash2, X } from 'lucide-react';
import { useRoomoraStore } from '@/store/useRoomoraStore';
import { useSelectedItem } from '@/store/selectors';
import { itemPositionRange } from '@/scene/roomBounds';
import { assetCatalogEntry } from '@/data/assetCatalogAdapter';
import type { FurnitureItem } from '@/shared/contracts';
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

export interface InspectorProps {
  /** Optional shell-level delete handler (supports simple undo-delete toast). */
  onDeleteItem?: (item: FurnitureItem) => void;
}

export function Inspector({ onDeleteItem }: InspectorProps) {
  const item = useSelectedItem();
  const dims = useRoomoraStore((s) => s.project.dimensions);
  const select = useRoomoraStore((s) => s.select);
  const updateItem = useRoomoraStore((s) => s.updateItem);
  const duplicateItem = useRoomoraStore((s) => s.duplicateItem);
  const removeItem = useRoomoraStore((s) => s.removeItem);
  // On mobile (< sm) start collapsed as a compact bottom-sheet peek bar so the
  // 3D scene and gizmo remain visible; users tap to expand full controls.
  const [mobileExpanded, setMobileExpanded] = useState(false);
  // TASK038: «ابعاد و اندازه‌ها» starts open on desktop (sm+), collapsed on
  // mobile so the card stays compact (height control lives inside it).
  const [dimsOpen, setDimsOpen] = useState(() => window.innerWidth >= 640);

  if (!item) return null;

  const def = FURNITURE[item.type];
  const shell = toShellFurnitureItem(item);
  const categoryLabel = FURNITURE_CATEGORIES.find((c) => c.id === def.category)?.label ?? def.category;
  const rotation360 = ((shell.rotationDeg % 360) + 360) % 360;

  // TASK037 (B): bind the position sliders to the shared itemPositionRange
  // contract (TASK034) — the exact store clamp bounds for this item at its
  // current scale/rotation inside the current room (TASK036 dimensions).
  // Recomputed on every render, so scale/rotation/room-size changes always
  // move the slider bounds with them; no selectable value can be rejected
  // or dead-zoned by the store clamp.
  // TASK040: the range also carries the vertical bounds [0, ceiling -
  // effectiveHeight]; heightScale participates because a taller item may
  // not rise as high. (heightScale itself is still edited separately in
  // «ابعاد و اندازه‌ها» below — placement ≠ physical height.)
  const heightScale = item.heightScale ?? 1;
  const range = itemPositionRange(def.size, item.scale, item.rotationY, dims, heightScale);

  // TASK037 (E): the GLB path only tints materials named in the catalog's
  // tintMaterials (see FurnitureModel) — GLB types declaring none (tv,
  // floorLamp, plant) cannot be tinted there, so the color control is
  // disabled for them. Tintable GLBs and procedural models keep the
  // previous behavior.
  // TASK038: effective current height in metres (catalog height × uniform
  // scale × independent height multiplier) — shown next to the height slider.
  const currentHeightM = def.size[1] * item.scale * heightScale;
  const catalogEntry = assetCatalogEntry(item.type);
  const tintDisabled =
    catalogEntry?.model.kind === 'gltf' && !(catalogEntry.model.tintMaterials?.length);

  const rotateTo = (deg: number) =>
    updateItem(item.id, shellEditToPatch(item, { rotationDeg: normalizeDeg(deg) }));

  const handleDelete = () => {
    if (onDeleteItem) onDeleteItem(item);
    else removeItem(item.id);
  };

  return (
    <section
      role="region"
      aria-label="مشخصات شیء انتخاب‌شده"
      className={[
        'animate-fade-up flex w-full flex-col rounded-2xl border border-line bg-white shadow-warm-md',
        mobileExpanded ? 'max-h-[46vh] sm:max-h-[72vh]' : 'sm:max-h-[72vh]',
      ].join(' ')}
    >
      {/* Header: identity + compact mobile bottom-sheet toggle & quick actions */}
      <div
        className={[
          'flex shrink-0 items-center gap-2 px-3 py-2.5 sm:items-start sm:gap-2.5 sm:p-4 sm:pb-3',
          mobileExpanded ? 'border-b border-line sm:border-b-0' : 'sm:border-b-0',
        ].join(' ')}
      >
        <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
          {FURNITURE_ICONS[item.type]}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-xs sm:text-sm font-bold text-inkWarm">{def.label}</h3>
          <p className="mt-0.5 truncate text-[10px] sm:text-[11px] text-inkWarm-secondary">
            {categoryLabel} · ابعاد {faNum(def.size[0], 1)}×{faNum(def.size[2], 1)} متر
          </p>
        </div>

        {/* Mobile-only compact peek actions + expand/collapse toggle */}
        <div className="flex shrink-0 items-center gap-1 sm:hidden">
          {!mobileExpanded && (
            <>
              <IconButton
                label="چرخش ۴۵ درجه"
                size="sm"
                onClick={() => rotateTo(shell.rotationDeg + 45)}
              >
                <RotateCw className="h-3.5 w-3.5" />
              </IconButton>
              <IconButton
                label="حذف شیء"
                size="sm"
                variant="danger"
                onClick={handleDelete}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </IconButton>
            </>
          )}
          <IconButton
            label={mobileExpanded ? 'جمع کردن مشخصات' : 'باز کردن مشخصات'}
            size="sm"
            aria-expanded={mobileExpanded}
            onClick={() => setMobileExpanded((v) => !v)}
          >
            {mobileExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </IconButton>
        </div>

        <IconButton label="لغو انتخاب" size="sm" onClick={() => select(null)}>
          <X className="h-4 w-4" />
        </IconButton>
      </div>

      {/* Expandable body: collapsed by default on mobile (< sm), always shown on sm+ */}
      <div
        className={[
          'min-h-0 flex-1 overflow-y-auto scroll-thin space-y-4 px-3.5 pb-3 pt-3 sm:block sm:px-4 sm:pb-4 sm:pt-0',
          mobileExpanded ? 'block' : 'hidden',
        ].join(' ')}
      >
        {/* Position (synced with exact store/engine clamp bounds) */}
        <div>
          <GroupTitle>موقعیت</GroupTitle>
          <Slider
            label="موقعیت افقی (چپ/راست)"
            value={Math.min(range.maxX, Math.max(range.minX, item.position[0]))}
            valueLabel={`${faNum(item.position[0], 2)} متر`}
            min={range.minX}
            max={range.maxX}
            step={0.05}
            onChange={(v) => updateItem(item.id, shellEditToPatch(item, { x: v }))}
          />
          <Slider
            label="موقعیت عمقی (جلو/عقب)"
            value={Math.min(range.maxZ, Math.max(range.minZ, item.position[2]))}
            valueLabel={`${faNum(item.position[2], 2)} متر`}
            min={range.minZ}
            max={range.maxZ}
            step={0.05}
            onChange={(v) => updateItem(item.id, shellEditToPatch(item, { z: v }))}
          />
          {/* TASK040: vertical placement (base height above the floor).
              Distinct from «ارتفاع» (heightScale) in «ابعاد و اندازه‌ها»:
              this slider moves the whole object up/down; that one
              stretches the object itself. Limits come from the shared
              range contract (ceiling − effective height). */}
          <Slider
            label="ارتفاع از کف"
            value={Math.min(range.maxY, Math.max(range.minY, item.position[1]))}
            valueLabel={`${faNum(item.position[1], 2)} متر`}
            min={range.minY}
            max={range.maxY}
            step={0.05}
            onChange={(v) => updateItem(item.id, shellEditToPatch(item, { y: v }))}
          />
        </div>

        {/* Rotation: precise slider + quick chips (bidi-safe LTR labels) */}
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
              { label: '−۱۵°', apply: () => rotateTo(shell.rotationDeg - 15) },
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
                <span dir="ltr">{chip.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Scale (canonical clamp 0.5–1.9, Task 015) */}
        {/* Dimensions (TASK038): collapsible «ابعاد و اندازه‌ها» holding the
            uniform scale + the independent height control (current height
            shown in metres). Collapsed by default on mobile. */}
        <div>
          <button
            type="button"
            onClick={() => setDimsOpen((o) => !o)}
            aria-expanded={dimsOpen}
            className="mb-2 flex w-full items-center justify-between"
          >
            <span className="text-xs font-bold text-inkWarm">ابعاد و اندازه‌ها</span>
            {dimsOpen ? (
              <ChevronDown size={15} className="text-inkWarm-secondary" />
            ) : (
              <ChevronUp size={15} className="text-inkWarm-secondary" />
            )}
          </button>
          {dimsOpen && (
            <div className="space-y-1">
              <Slider
                label="مقیاس"
                value={item.scale}
                valueLabel={faNum(item.scale, 2)}
                min={0.5}
                max={1.9}
                step={0.05}
                onChange={(v) => updateItem(item.id, shellEditToPatch(item, { scale: v }))}
              />
              <Slider
                label="ارتفاع"
                value={heightScale}
                valueLabel={`${faNum(currentHeightM, 2)} متر`}
                min={0.5}
                max={1.9}
                step={0.05}
                onChange={(v) => updateItem(item.id, { heightScale: v })}
              />
            </div>
          )}
        </div>

        {/* Color (canonical per-item override; catalog default otherwise) */}
        <div>
          <GroupTitle>رنگ و پوشش</GroupTitle>
          <div className="flex items-center justify-between gap-2">
            <label
              className={`relative h-9 w-14 overflow-hidden rounded-lg border border-line ${tintDisabled ? 'opacity-50' : ''}`}
              title={tintDisabled ? 'رنگ این مدل سه‌بعدی ثابت است' : 'انتخاب رنگ'}
              style={{ backgroundColor: displayColor(shell) }}
            >
              <input
                type="color"
                value={displayColor(shell)}
                aria-label="انتخاب رنگ جزء"
                disabled={tintDisabled}
                onChange={(e) => updateItem(item.id, { color: e.target.value })}
                className={`absolute inset-0 h-full w-full opacity-0 ${tintDisabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
              />
            </label>
            <span className="text-xs text-inkWarm-secondary">
              {tintDisabled ? 'رنگ این مدل ثابت است' : item.color ? 'رنگ سفارشی' : 'رنگ پیش‌فرض کاتالوگ'}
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
      </div>

      {/* Actions: pinned footer on mobile (no overlap over scrolled content) */}
      <div
        className={[
          'shrink-0 gap-2 border-t border-line/70 bg-white px-3.5 py-2.5 rounded-b-2xl sm:flex sm:border-t-0 sm:bg-transparent sm:px-4 sm:pb-4 sm:pt-0',
          mobileExpanded ? 'flex' : 'hidden',
        ].join(' ')}
      >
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
          onClick={handleDelete}
        >
          حذف
        </Button>
      </div>
    </section>
  );
}
