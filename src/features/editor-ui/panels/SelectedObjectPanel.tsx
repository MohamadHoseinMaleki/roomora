import {
  Copy,
  Crosshair,
  Lock,
  MousePointerClick,
  RotateCcw,
  RotateCw,
  Trash2,
  Unlock,
} from 'lucide-react';
import { getCatalogItem } from '../../../data';
import { useRoomoraStore } from '../../../store';
import { formatDegrees, formatMeters, toPersianDigits } from '../../../utils/format';
import { Badge, Button, EmptyState, IconButton, Input, SectionHeader, Slider } from '../../../components/ui';

/**
 * Dedicated inspector panel for the currently selected object.
 * Syncs every property (label, color, X/Z coordinates, rotation, scale, lock)
 * directly with the shared Zustand store and flows to Mostafa's 3D RoomScene.
 */
export function SelectedObjectPanel() {
  const {
    editorMode,
    dimensions,
    furniture,
    selectedFurnitureId,
    updateFurnitureItem,
    toggleFurnitureLock,
    resetFurnitureTransform,
    duplicateFurniture,
    removeFurniture,
    setActiveTab,
  } = useRoomoraStore();

  if (editorMode === 'bathroom') {
    return (
      <EmptyState
        compact
        icon={<MousePointerClick className="h-5 w-5" />}
        title="حالت حمام و سرویس فعال است"
        description="تنظیمات کاشی، روشویی، شیرآلات و دوش از پنل سمت راست کنترل می‌شوند."
      />
    );
  }

  const item = furniture.find((f) => f.instanceId === selectedFurnitureId);

  if (!item) {
    return (
      <EmptyState
        compact
        icon={<MousePointerClick className="h-5 w-5" />}
        title="شیء انتخاب نشده است"
        description="برای مشاهده و ویرایش ابعاد، موقعیت، چرخش و رنگ، روی یکی از اشیای پلان کلیک کنید."
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveTab('furniture')}
          >
            افزودن مبلمان
          </Button>
        }
      />
    );
  }

  const catalog = getCatalogItem(item.catalogId);
  const scale = item.scale ?? 1;
  const maxX = Math.max(0.5, Number((dimensions.width / 2 - 0.25).toFixed(1)));
  const maxZ = Math.max(0.5, Number((dimensions.length / 2 - 0.25).toFixed(1)));

  return (
    <div className="space-y-5">
      {/* Header card */}
      <div className="rounded-[var(--radius-lg)] border border-border bg-surface-subtle/65 p-3 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="h-5 w-5 rounded-md border border-black/15 shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <div className="min-w-0">
              <p className="text-xs font-bold text-ink truncate">{item.label}</p>
              {catalog && (
                <p className="text-[10px] text-ink-muted truncate">{catalog.style}</p>
              )}
            </div>
          </div>
          <Badge tone={item.locked ? 'warning' : 'accent'}>
            {item.locked ? 'قفل‌شده' : 'فعال'}
          </Badge>
        </div>

        <Input
          label="نام نمایشی شیء"
          value={item.label}
          onChange={(e) => updateFurnitureItem(item.instanceId, { label: e.target.value })}
        />

        {catalog && (
          <div className="flex items-center justify-between text-[10px] text-ink-muted pt-1 border-t border-border/70 tabular-nums">
            <span>ابعاد پایه:</span>
            <span>
              {toPersianDigits((catalog.width * scale).toFixed(2))} ×{' '}
              {toPersianDigits((catalog.depth * scale).toFixed(2))} ×{' '}
              {toPersianDigits((catalog.height * scale).toFixed(2))} متر
            </span>
          </div>
        )}
      </div>

      {/* Color customization */}
      <section>
        <SectionHeader title="رنگ و پوشش" />
        <div className="flex flex-wrap items-center gap-2 rounded-[var(--radius-md)] border border-border bg-surface p-2.5">
          {(catalog?.colorOptions ?? [item.color]).map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => updateFurnitureItem(item.instanceId, { color: hex })}
              aria-label={`انتخاب رنگ ${hex}`}
              className={[
                'h-7 w-7 rounded-full border transition-transform',
                item.color.toLowerCase() === hex.toLowerCase()
                  ? 'border-accent ring-2 ring-accent/30 scale-105'
                  : 'border-black/15 hover:scale-105',
              ].join(' ')}
              style={{ backgroundColor: hex }}
            />
          ))}
          <label
            title="انتخاب رنگ دلخواه"
            className="relative flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-border-strong bg-surface-subtle text-[10px] font-bold text-ink-secondary cursor-pointer hover:border-accent"
          >
            +
            <input
              type="color"
              value={item.color}
              onChange={(e) => updateFurnitureItem(item.instanceId, { color: e.target.value })}
              className="sr-only"
            />
          </label>
        </div>
      </section>

      {/* Transform: Position */}
      <section className="space-y-3">
        <SectionHeader
          title="موقعیت در فضا"
          subtitle="نسبت به مرکز اتاق (متر)"
          action={
            <button
              type="button"
              onClick={() => resetFurnitureTransform(item.instanceId)}
              className="inline-flex items-center gap-1 text-[10px] font-medium text-accent hover:underline"
            >
              <Crosshair className="h-3 w-3" />
              مرکز
            </button>
          }
        />
        <div
          className={[
            'rounded-[var(--radius-md)] border border-border bg-surface p-3 space-y-3.5 transition-opacity',
            item.locked ? 'opacity-50 pointer-events-none' : '',
          ].join(' ')}
        >
          <Slider
            label="محور افقی (X)"
            value={item.x}
            min={-maxX}
            max={maxX}
            step={0.05}
            valueLabel={formatMeters(item.x)}
            onChange={(val) => updateFurnitureItem(item.instanceId, { x: val })}
          />
          <Slider
            label="محور عمق (Z)"
            value={item.z}
            min={-maxZ}
            max={maxZ}
            step={0.05}
            valueLabel={formatMeters(item.z)}
            onChange={(val) => updateFurnitureItem(item.instanceId, { z: val })}
          />
        </div>
        {item.locked && (
          <p className="text-[10px] text-warning">
            موقعیت قفل است؛ برای جابه‌جایی ابتدا قفل شیء را باز کنید.
          </p>
        )}
      </section>

      {/* Rotation & Scale */}
      <section className="space-y-3">
        <SectionHeader title="چرخش و مقیاس" />
        <div className="rounded-[var(--radius-md)] border border-border bg-surface p-3 space-y-4">
          <div className="space-y-2.5">
            <Slider
              label="زاویه چرخش (محور Y)"
              value={item.rotation}
              min={0}
              max={359}
              step={1}
              valueLabel={formatDegrees(item.rotation)}
              onChange={(val) => updateFurnitureItem(item.instanceId, { rotation: val })}
            />
            <div className="grid grid-cols-4 gap-1">
              {[0, 90, 180, 270].map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => updateFurnitureItem(item.instanceId, { rotation: deg })}
                  className={[
                    'rounded-[var(--radius-sm)] border py-1 text-[10px] font-medium tabular-nums transition-colors',
                    item.rotation === deg
                      ? 'border-accent bg-accent-soft text-accent'
                      : 'border-border bg-surface-subtle text-ink-secondary hover:text-ink',
                  ].join(' ')}
                >
                  {toPersianDigits(deg)}°
                </button>
              ))}
            </div>
            <div className="flex items-center justify-center gap-2 pt-0.5">
              <IconButton
                label="چرخش ۱۵ درجه پادساعتگرد"
                size="sm"
                variant="subtle"
                onClick={() => updateFurnitureItem(item.instanceId, { rotation: item.rotation - 15 })}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </IconButton>
              <IconButton
                label="چرخش ۱۵ درجه ساعتگرد"
                size="sm"
                variant="subtle"
                onClick={() => updateFurnitureItem(item.instanceId, { rotation: item.rotation + 15 })}
              >
                <RotateCw className="h-3.5 w-3.5" />
              </IconButton>
            </div>
          </div>

          <div className="pt-3 border-t border-border/70">
            <Slider
              label="مقیاس اندازه"
              value={scale}
              min={0.7}
              max={1.4}
              step={0.05}
              valueLabel={`${toPersianDigits(Math.round(scale * 100))}٪`}
              onChange={(val) => updateFurnitureItem(item.instanceId, { scale: val })}
            />
          </div>
        </div>
      </section>

      {/* Asset key for 3D developer transparency */}
      {catalog && (
        <div className="rounded-[var(--radius-md)] border border-border/80 bg-surface-subtle/50 px-3 py-2">
          <p className="text-[10px] text-ink-muted">کلید مدل سه‌بعدی (GLB/GLTF):</p>
          <p className="mt-0.5 text-[10px] font-mono text-ink-secondary truncate" dir="ltr">
            {catalog.assetKey}
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-border">
        <Button
          size="sm"
          variant={item.locked ? 'outline' : 'secondary'}
          iconStart={item.locked ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
          onClick={() => toggleFurnitureLock(item.instanceId)}
        >
          {item.locked ? 'باز کردن' : 'قفل'}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          iconStart={<Copy className="h-3.5 w-3.5" />}
          onClick={() => duplicateFurniture(item.instanceId)}
        >
          کپی
        </Button>
        <Button
          size="sm"
          variant="danger"
          iconStart={<Trash2 className="h-3.5 w-3.5" />}
          onClick={() => removeFurniture(item.instanceId)}
        >
          حذف
        </Button>
      </div>
    </div>
  );
}
