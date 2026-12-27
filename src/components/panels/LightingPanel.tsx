import type { ReactNode } from 'react';
import { Lamp, Moon, Snowflake, Sun, Sunrise, Sunset, SunDim } from 'lucide-react';
import { useRoomoraStore } from '@/store/useRoomoraStore';
import { LIGHTING_PRESETS } from '@/data/presets';
import type { LightingPresetId } from '@/store/types';
import { Section } from '../ui';

const ICONS: Record<LightingPresetId, ReactNode> = {
  morning: <Sunrise size={20} />,
  noon: <Sun size={20} />,
  evening: <Sunset size={20} />,
  night: <Moon size={20} />,
  warm: <Lamp size={20} />,
  cool: <Snowflake size={20} />,
};

const DESCRIPTIONS: Record<LightingPresetId, string> = {
  morning: 'نور نرم صبحگاهی از پنجره',
  noon: 'روشن و واضح، مناسب بررسی رنگ‌ها',
  evening: 'نور طلایی غروب',
  night: 'فضای آرام با نور چراغ‌ها',
  warm: 'حس صمیمی و دنج',
  cool: 'نور سفید مدرن و تمیز',
};

export function LightingPanel() {
  const lighting = useRoomoraStore((s) => s.project.lighting);
  const setLighting = useRoomoraStore((s) => s.setLighting);
  const furnitureCount = useRoomoraStore((s) => s.project.furniture.length);

  return (
    <div className="space-y-4">
      <Section
        title="حالت نورپردازی"
        icon={<SunDim size={16} />}
        hint="شدت نور محیط و جهت نور اصلی تغییر می‌کند؛ چراغ‌های صحنه (لوستر و چراغ ایستاده) همیشه روشن‌اند."
      >
        <div className="grid grid-cols-2 gap-2">
          {LIGHTING_PRESETS.map((preset) => {
            const active = lighting === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setLighting(preset.id)}
                className={`flex flex-col items-start gap-1.5 rounded-2xl border p-3 text-right transition ${
                  active
                    ? 'border-accent bg-accent-soft shadow-warm-sm'
                    : 'border-line bg-surface hover:border-line-strong hover:bg-surface-muted'
                }`}
              >
                <span className="flex w-full items-center justify-between">
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-full"
                    style={{ backgroundColor: `${preset.tint}33`, color: preset.tint }}
                  >
                    {ICONS[preset.id]}
                  </span>
                  {active && (
                    <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-white">
                      فعال
                    </span>
                  )}
                </span>
                <span className="text-sm font-bold text-inkWarm">{preset.name}</span>
                <span className="text-[11px] leading-4 text-inkWarm-secondary">{DESCRIPTIONS[preset.id]}</span>
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="راهنمای نور" icon={<Lamp size={16} />}>
        <ul className="list-inside list-disc space-y-1.5 text-xs leading-6 text-inkWarm-secondary">
          <li>حالت «ظهر» دقیق‌ترین نمایش رنگ دیوار و کف را می‌دهد.</li>
          <li>برای دیدن اثر لوستر و چراغ ایستاده، حالت «شب» را امتحان کنید؛ ({furnitureCount} جزء در صحنه است).</li>
          <li>نور جهت‌دار اصلی از سمت راست بالای صحنه می‌تابد و سایه‌های واقعی ایجاد می‌کند.</li>
        </ul>
      </Section>
    </div>
  );
}
