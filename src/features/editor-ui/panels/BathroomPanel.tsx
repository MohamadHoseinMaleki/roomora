import { Flame, Sparkles } from 'lucide-react';
import type { BathroomMirrorShape, BathroomShowerType } from '../../../contracts';
import {
  BATHROOM_FIXTURES,
  BATHROOM_FLOOR_TILES,
  BATHROOM_VANITY_FINISHES,
  BATHROOM_WALL_TILES,
} from '../../../data';
import { useRoomoraStore } from '../../../store';
import { Badge, Button, SectionHeader, Swatch } from '../../../components/ui';

const SHOWER_TYPES: { id: BathroomShowerType; label: string; subtitle: string }[] = [
  { id: 'walk_in_glass', label: 'دوش واک‌این شیشه‌ای', subtitle: 'باز و مدرن با شیشه سکوریت' },
  { id: 'framed_cabin', label: 'کابین دوش قاب‌دار', subtitle: 'عایق کامل پاشش آب' },
  { id: 'bathtub_combo', label: 'وان و دوش ترکیبی', subtitle: 'مناسب حمام‌های مستر بزرگ' },
];

const MIRROR_SHAPES: { id: BathroomMirrorShape; label: string }[] = [
  { id: 'arch', label: 'قوسی' },
  { id: 'round', label: 'گرد' },
  { id: 'rectangular', label: 'مستطیل' },
];

export function BathroomPanel() {
  const { bathroom, updateBathroom, editorMode, setEditorMode } = useRoomoraStore();

  return (
    <div className="space-y-6">
      {/* Mode Banner */}
      <div className="flex items-center justify-between gap-2 rounded-[var(--radius-lg)] border border-accent-border bg-accent-soft/50 p-3">
        <div>
          <Badge tone="accent">بخش تخصصی حمام و سرویس</Badge>
          <p className="mt-1 text-[11px] text-ink-secondary">
            {editorMode === 'bathroom'
              ? 'پلان حمام روی صفحه نمایش فعال است.'
              : 'برای مشاهده تغییرات، پلان حمام را فعال کنید.'}
          </p>
        </div>
        {editorMode !== 'bathroom' && (
          <Button size="sm" variant="primary" onClick={() => setEditorMode('bathroom')}>
            نمایش حمام
          </Button>
        )}
      </div>

      {/* Wall Tiles */}
      <section>
        <SectionHeader
          title="کاشی و سنگ دیوار"
          subtitle="پوشش مقاوم در برابر رطوبت و بخار"
        />
        <div className="space-y-2">
          {BATHROOM_WALL_TILES.map((tile) => (
            <Swatch
              key={tile.id}
              layout="tile"
              label={tile.name}
              subtitle={tile.subtitle}
              color={tile.color}
              secondaryColor={tile.secondaryColor}
              selected={bathroom.wallTileId === tile.id}
              onClick={() => updateBathroom({ wallTileId: tile.id })}
            />
          ))}
        </div>
      </section>

      {/* Floor Tiles */}
      <section>
        <SectionHeader title="کف‌پوش حمام" subtitle="سرامیک و سنگ‌های ضدلغزش" />
        <div className="grid grid-cols-1 gap-2">
          {BATHROOM_FLOOR_TILES.map((tile) => (
            <Swatch
              key={tile.id}
              layout="tile"
              label={tile.name}
              subtitle={tile.subtitle}
              color={tile.color}
              selected={bathroom.floorTileId === tile.id}
              onClick={() => updateBathroom({ floorTileId: tile.id })}
            />
          ))}
        </div>
      </section>

      {/* Vanity Finish */}
      <section>
        <SectionHeader title="رنگ و متریال کابینت روشویی" />
        <div className="grid grid-cols-2 gap-2">
          {BATHROOM_VANITY_FINISHES.map((v) => (
            <Swatch
              key={v.id}
              layout="tile"
              label={v.name}
              subtitle={v.subtitle}
              color={v.color}
              selected={bathroom.vanityFinishId === v.id}
              onClick={() => updateBathroom({ vanityFinishId: v.id })}
            />
          ))}
        </div>
      </section>

      {/* Fixture finish */}
      <section>
        <SectionHeader title="رنگ شیرآلات و یراق" />
        <div className="grid grid-cols-4 gap-2 rounded-[var(--radius-lg)] border border-border bg-surface p-3">
          {BATHROOM_FIXTURES.map((f) => (
            <Swatch
              key={f.id}
              label={f.name}
              color={f.color}
              selected={bathroom.fixtureFinish === f.id}
              onClick={() => updateBathroom({ fixtureFinish: f.id })}
            />
          ))}
        </div>
      </section>

      {/* Shower enclosure */}
      <section>
        <SectionHeader title="نوع فضای دوش" />
        <div className="space-y-2">
          {SHOWER_TYPES.map((opt) => {
            const active = bathroom.showerType === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateBathroom({ showerType: opt.id })}
                className={[
                  'w-full rounded-[var(--radius-md)] border px-3 py-2.5 text-right transition-all',
                  active
                    ? 'border-accent bg-accent-soft/45 ring-1 ring-accent/20'
                    : 'border-border bg-surface hover:border-border-strong',
                ].join(' ')}
              >
                <p className="text-xs font-bold text-ink">{opt.label}</p>
                <p className="mt-0.5 text-[10px] text-ink-secondary">{opt.subtitle}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Mirror Shape */}
      <section>
        <SectionHeader title="فرم آینه روشویی" />
        <div className="grid grid-cols-3 gap-2">
          {MIRROR_SHAPES.map((m) => {
            const active = bathroom.mirrorShape === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => updateBathroom({ mirrorShape: m.id })}
                className={[
                  'rounded-[var(--radius-md)] border py-2.5 text-xs font-semibold transition-all',
                  active
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink',
                ].join(' ')}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Add-on toggles */}
      <section className="space-y-2">
        <button
          type="button"
          onClick={() => updateBathroom({ ledMirror: !bathroom.ledMirror })}
          className={[
            'w-full flex items-center justify-between rounded-[var(--radius-md)] border p-3 text-right transition-all',
            bathroom.ledMirror
              ? 'border-accent bg-accent-soft/45'
              : 'border-border bg-surface hover:border-border-strong',
          ].join(' ')}
        >
          <span className="flex items-center gap-2 text-xs font-semibold text-ink">
            <Sparkles className="h-4 w-4 text-terracotta" />
            آینه بک‌لایت LED
          </span>
          <span
            className={[
              'h-5 w-9 rounded-full p-0.5 flex items-center transition-colors',
              bathroom.ledMirror ? 'bg-accent justify-start' : 'bg-surface-muted justify-end',
            ].join(' ')}
          >
            <span className="h-4 w-4 rounded-full bg-white shadow-sm" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => updateBathroom({ heatedFloor: !bathroom.heatedFloor })}
          className={[
            'w-full flex items-center justify-between rounded-[var(--radius-md)] border p-3 text-right transition-all',
            bathroom.heatedFloor
              ? 'border-accent bg-accent-soft/45'
              : 'border-border bg-surface hover:border-border-strong',
          ].join(' ')}
        >
          <span className="flex items-center gap-2 text-xs font-semibold text-ink">
            <Flame className="h-4 w-4 text-terracotta" />
            سیستم گرمایش از کف
          </span>
          <span
            className={[
              'h-5 w-9 rounded-full p-0.5 flex items-center transition-colors',
              bathroom.heatedFloor ? 'bg-accent justify-start' : 'bg-surface-muted justify-end',
            ].join(' ')}
          >
            <span className="h-4 w-4 rounded-full bg-white shadow-sm" />
          </span>
        </button>
      </section>
    </div>
  );
}
