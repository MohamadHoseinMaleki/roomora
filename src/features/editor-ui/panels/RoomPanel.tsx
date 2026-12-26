import { Bath, Check, Maximize2, Ruler } from 'lucide-react';
import { ROOM_PRESETS } from '../../../data';
import { useRoomoraStore } from '../../../store';
import { formatArea, formatMeters, formatVolume, toPersianDigits } from '../../../utils/format';
import { Badge, Button, Card, SectionHeader, Slider } from '../../../components/ui';

export function RoomPanel() {
  const { presetId, dimensions, applyPreset, setDimensions, setEditorMode, setActiveTab } =
    useRoomoraStore();

  return (
    <div className="space-y-6">
      {/* Live area & volume summary */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-[var(--radius-md)] border border-border bg-surface-subtle/70 p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <Maximize2 className="h-3.5 w-3.5 text-accent" />
            <span>مساحت کف</span>
          </div>
          <p className="mt-1 text-sm font-bold text-ink tabular-nums">
            {formatArea(dimensions.width, dimensions.length)}
          </p>
        </div>
        <div className="rounded-[var(--radius-md)] border border-border bg-surface-subtle/70 p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <Ruler className="h-3.5 w-3.5 text-terracotta" />
            <span>حجم فضا</span>
          </div>
          <p className="mt-1 text-sm font-bold text-ink tabular-nums">
            {formatVolume(dimensions.width, dimensions.length, dimensions.height)}
          </p>
        </div>
      </div>

      {/* Room Dimensions */}
      <section>
        <SectionHeader
          title="ابعاد اتاق"
          subtitle="تغییر با اسلایدر یا ورود عدد دقیق بر حسب متر"
        />
        <Card padding="md" className="space-y-4">
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { label: 'خواب ۳×۴', w: 3.4, l: 4.0, h: 2.8 },
              { label: 'نشیمن ۴×۵', w: 4.8, l: 4.0, h: 2.85 },
              { label: 'پذیرایی ۵×۶', w: 6.0, l: 4.8, h: 3.0 },
            ].map((chip) => {
              const matched =
                Math.abs(dimensions.width - chip.w) < 0.05 &&
                Math.abs(dimensions.length - chip.l) < 0.05;
              return (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => setDimensions({ width: chip.w, length: chip.l, height: chip.h })}
                  className={[
                    'rounded-[var(--radius-sm)] border py-1.5 px-1 text-[10px] font-medium transition-colors',
                    matched
                      ? 'border-accent bg-accent-soft text-accent'
                      : 'border-border bg-surface-subtle text-ink-secondary hover:text-ink',
                  ].join(' ')}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          <Slider
            label="عرض فضا (محور X)"
            value={dimensions.width}
            min={2.4}
            max={12}
            step={0.1}
            valueLabel={formatMeters(dimensions.width)}
            onChange={(val) => setDimensions({ width: val })}
          />
          <Slider
            label="طول / عمق فضا (محور Z)"
            value={dimensions.length}
            min={2.4}
            max={12}
            step={0.1}
            valueLabel={formatMeters(dimensions.length)}
            onChange={(val) => setDimensions({ length: val })}
          />
          <Slider
            label="ارتفاع سقف (محور Y)"
            value={dimensions.height}
            min={2.4}
            max={4.8}
            step={0.05}
            valueLabel={formatMeters(dimensions.height)}
            onChange={(val) => setDimensions({ height: val })}
          />

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/70">
            {[
              { key: 'width' as const, label: 'عرض (م)', min: 2.4, max: 12, step: 0.1 },
              { key: 'length' as const, label: 'طول (م)', min: 2.4, max: 12, step: 0.1 },
              { key: 'height' as const, label: 'ارتفاع (م)', min: 2.4, max: 4.8, step: 0.05 },
            ].map((field) => (
              <label key={field.key} className="block space-y-1">
                <span className="block text-[10px] text-ink-muted">{field.label}</span>
                <input
                  type="number"
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={dimensions[field.key]}
                  onChange={(e) => {
                    const num = parseFloat(e.target.value);
                    if (!Number.isNaN(num)) {
                      setDimensions({ [field.key]: num });
                    }
                  }}
                  dir="ltr"
                  className="h-8 w-full rounded-[var(--radius-sm)] border border-border bg-surface-subtle px-2 text-center text-xs font-semibold text-ink tabular-nums focus:bg-surface focus:border-accent focus:outline-none"
                />
              </label>
            ))}
          </div>
          <p className="text-[10px] text-ink-muted">
            محدوده مجاز: عرض و طول ۲٫۴ تا ۱۲ متر · ارتفاع سقف ۲٫۴ تا ۴٫۸ متر
          </p>
        </Card>
      </section>

      {/* Predefined Iranian Room Presets */}
      <section>
        <SectionHeader
          title="الگوهای آماده ایرانی"
          subtitle="انتخاب هر الگو ابعاد، متریال و چیدمان اولیه را اعمال می‌کند"
        />
        <div className="space-y-2.5">
          {ROOM_PRESETS.map((preset) => {
            const active = preset.id === presetId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={[
                  'w-full text-right rounded-[var(--radius-lg)] border p-3 transition-all duration-150 flex items-start gap-3',
                  active
                    ? 'border-accent bg-accent-soft/45 ring-1 ring-accent/20'
                    : 'border-border bg-surface hover:border-border-strong hover:bg-surface-subtle/50',
                ].join(' ')}
              >
                {/* Miniature architectural swatch preview */}
                <div
                  className="relative h-14 w-14 shrink-0 rounded-[var(--radius-md)] border border-black/10 overflow-hidden shadow-inner"
                  style={{ backgroundColor: preset.wallPreviewColor }}
                >
                  <div
                    className="absolute inset-2 rounded-[5px] border border-black/10"
                    style={{ backgroundColor: preset.floorPreviewColor }}
                  />
                  <div
                    className="absolute bottom-3 left-3 right-3 h-2 rounded-full opacity-90"
                    style={{ backgroundColor: preset.accentColor }}
                  />
                  {active && (
                    <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-white">
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-ink truncate">{preset.name}</h4>
                    <Badge tone={active ? 'accent' : 'neutral'}>{preset.styleTag}</Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-ink-secondary line-clamp-1">
                    {preset.subtitle}
                  </p>
                  <p className="mt-1.5 text-[10px] text-ink-muted tabular-nums">
                    {toPersianDigits(preset.dimensions.width)} × {toPersianDigits(preset.dimensions.length)} متر · ارتفاع {toPersianDigits(preset.dimensions.height)} متر
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bathroom entry card */}
      <section className="rounded-[var(--radius-lg)] border border-accent-border/80 bg-accent-soft/45 p-3.5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-surface border border-accent-border text-accent">
            <Bath className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-xs font-bold text-ink">بخش طراحی حمام و سرویس</h4>
            <p className="mt-0.5 text-[11px] text-ink-secondary leading-relaxed">
              کاشی دیوار، کف ضدلغزش، روشویی، شیرآلات و نوع کابین دوش را مستقل تنظیم کنید.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-2.5"
              onClick={() => {
                setEditorMode('bathroom');
                setActiveTab('bathroom');
              }}
            >
              ورود به طراحی حمام
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
