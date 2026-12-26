import { Check, Lightbulb, Moon, Sparkles, Sun, Sunset } from 'lucide-react';
import { LIGHTING_PRESETS } from '../../../data';
import { useRoomoraStore } from '../../../store';
import { toPersianDigits } from '../../../utils/format';
import { Card, SectionHeader, Slider } from '../../../components/ui';

const presetIcons: Record<string, typeof Sun> = {
  daylight: Sun,
  golden_hour: Sunset,
  cozy_night: Moon,
  studio: Sparkles,
};

export function LightingPanel() {
  const { lighting, curtain, applyLightingPreset, updateLighting, setActiveTab } = useRoomoraStore();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-accent-border/80 bg-accent-soft/45 px-3 py-2.5 text-[11px]">
        <span className="text-ink-secondary">
          نور ورودی پنجره:{' '}
          <strong className="font-bold text-ink">
            {curtain.enabled ? `${toPersianDigits(curtain.openPercent)}٪ باز` : '۱۰۰٪ (بدون پرده)'}
          </strong>
        </span>
        <button
          type="button"
          onClick={() => setActiveTab('curtains')}
          className="font-semibold text-accent hover:underline shrink-0"
        >
          تنظیم پرده
        </button>
      </div>
      <section>
        <SectionHeader
          title="پیش‌تنظیم‌های نورپردازی"
          subtitle="حال‌وهوای نوری فضا را با یک کلیک تغییر دهید"
        />
        <div className="space-y-2.5">
          {LIGHTING_PRESETS.map((preset) => {
            const active = lighting.presetId === preset.id;
            const Icon = presetIcons[preset.id] ?? Sun;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyLightingPreset(preset.id)}
                className={[
                  'w-full flex items-start gap-3 rounded-[var(--radius-lg)] border p-3 text-right transition-all duration-150',
                  active
                    ? 'border-accent bg-accent-soft/45 ring-1 ring-accent/20'
                    : 'border-border bg-surface hover:border-border-strong hover:bg-surface-subtle/50',
                ].join(' ')}
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-black/10 text-ink shadow-inner"
                  style={{ backgroundColor: preset.ambientHex }}
                >
                  <Icon className="h-4.5 w-4.5 text-ink" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-ink">{preset.name}</span>
                    <span className="text-[10px] text-ink-muted tabular-nums">
                      {toPersianDigits(preset.colorTemperatureK)}K · {preset.timeLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-ink-secondary leading-relaxed">
                    {preset.description}
                  </p>
                </div>
                {active && (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-white mt-0.5">
                    <Check className="h-3 w-3" strokeWidth={2.8} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <SectionHeader
          title="تنظیم دقیق نور"
          subtitle="مقادیر مستقیماً برای موتور سه‌بعدی و پیش‌نمایش ذخیره می‌شوند"
        />
        <Card padding="md" className="space-y-5">
          <Slider
            label="شدت روشنایی"
            value={lighting.intensity}
            min={0.3}
            max={1.4}
            step={0.05}
            valueLabel={`${toPersianDigits(Math.round(lighting.intensity * 100))}٪`}
            onChange={(val) => updateLighting({ intensity: val })}
          />
          <Slider
            label="گرمای نور"
            value={lighting.warmth}
            min={0}
            max={100}
            step={1}
            valueLabel={
              lighting.warmth < 35
                ? 'خنک'
                : lighting.warmth < 68
                ? 'متعادل'
                : 'گرم'
            }
            helperText="سمت راست: نور سفید خنک (۰٪) · سمت چپ: نور آفتابی گرم (۱۰۰٪)"
            onChange={(val) => updateLighting({ warmth: val })}
          />
        </Card>
      </section>

      {/* Accent lamp toggle */}
      <section>
        <button
          type="button"
          onClick={() => updateLighting({ accentLightsEnabled: !lighting.accentLightsEnabled })}
          aria-pressed={lighting.accentLightsEnabled}
          className={[
            'w-full flex items-center justify-between gap-3 rounded-[var(--radius-lg)] border p-3.5 text-right transition-all',
            lighting.accentLightsEnabled
              ? 'border-accent bg-accent-soft/45'
              : 'border-border bg-surface hover:border-border-strong',
          ].join(' ')}
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-surface border border-border text-terracotta">
              <Lightbulb className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-xs font-bold text-ink">آباژورها و نورپردازی تاکیدی</p>
              <p className="text-[10px] text-ink-secondary">
                نمایش هاله گرم اطراف چراغ‌های ایستاده و نورهای مخفی
              </p>
            </div>
          </div>
          <span
            className={[
              'h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors flex items-center',
              lighting.accentLightsEnabled ? 'bg-accent justify-start' : 'bg-surface-muted justify-end',
            ].join(' ')}
          >
            <span className="h-4 w-4 rounded-full bg-white shadow-sm" />
          </span>
        </button>
      </section>
    </div>
  );
}
