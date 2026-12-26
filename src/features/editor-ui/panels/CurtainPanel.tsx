import { Blinds, Check, Eye, EyeOff, Sun } from 'lucide-react';
import { CURTAIN_COLORS, CURTAIN_STYLES } from '../../../data';
import { useRoomoraStore } from '../../../store';
import { toPersianDigits } from '../../../utils/format';
import { Badge, Card, SectionHeader, Slider, Swatch } from '../../../components/ui';

export function CurtainPanel() {
  const { curtain, updateCurtain } = useRoomoraStore();
  const activeColor = CURTAIN_COLORS.find((c) => c.id === curtain.colorId) ?? CURTAIN_COLORS[0];
  const activeStyle = CURTAIN_STYLES.find((s) => s.id === curtain.style) ?? CURTAIN_STYLES[0];

  const openRatio = curtain.openPercent / 100;
  const drapeWidthPct = Math.max(11, (1 - openRatio) * 48 + 10);

  return (
    <div className="space-y-6">
      {/* Enable / disable toggle */}
      <button
        type="button"
        onClick={() => updateCurtain({ enabled: !curtain.enabled })}
        aria-pressed={curtain.enabled}
        className={[
          'w-full flex items-center justify-between gap-3 rounded-[var(--radius-lg)] border p-3.5 text-right transition-all',
          curtain.enabled
            ? 'border-accent bg-accent-soft/45'
            : 'border-border bg-surface hover:border-border-strong',
        ].join(' ')}
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-surface border border-border text-accent">
            {curtain.enabled ? <Eye className="h-4.5 w-4.5" /> : <EyeOff className="h-4.5 w-4.5 text-ink-muted" />}
          </span>
          <div>
            <p className="text-xs font-bold text-ink">نمایش پرده روی پنجره</p>
            <p className="text-[10px] text-ink-secondary">
              {curtain.enabled ? 'پرده فعال و متصل به نور ورودی فضا است' : 'پنجره بدون پرده نمایش داده می‌شود'}
            </p>
          </div>
        </div>
        <span
          className={[
            'h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors flex items-center',
            curtain.enabled ? 'bg-accent justify-start' : 'bg-surface-muted justify-end',
          ].join(' ')}
        >
          <span className="h-4 w-4 rounded-full bg-white shadow-sm" />
        </span>
      </button>

      {/* Live visual window preview */}
      <div className="rounded-[var(--radius-lg)] border border-border bg-surface-subtle/60 p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-ink">پیش‌نمایش پنجره و بازشو</span>
          <Badge tone={curtain.enabled ? 'accent' : 'neutral'}>
            {curtain.enabled ? `${toPersianDigits(curtain.openPercent)}٪ باز` : 'بدون پرده'}
          </Badge>
        </div>

        <div className="relative h-28 rounded-[var(--radius-md)] border border-border bg-[#E9E4DC] overflow-hidden flex items-center justify-center">
          {/* Sky/Daylight glass */}
          <div className="relative w-[78%] h-[78%] rounded-[4px] border-2 border-[#5D666A] bg-gradient-to-b from-[#CDE3EC] to-[#EEF5F7] overflow-hidden">
            {/* Mullions */}
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[2px] bg-white/90" />
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] bg-white/90" />

            {/* Curtains overlay */}
            {curtain.enabled && curtain.style === 'roman_blind' && (
              <div
                className="absolute inset-x-0 top-0 border-b border-black/15 transition-all duration-200"
                style={{
                  height: `${Math.max(12, 100 - curtain.openPercent)}%`,
                  backgroundColor: activeColor.hex,
                  opacity: activeStyle.opacityHint,
                  backgroundImage:
                    'repeating-linear-gradient(0deg, rgba(30,28,25,0.08) 0 1px, transparent 1px 12px)',
                }}
              />
            )}

            {curtain.enabled && curtain.style !== 'roman_blind' && (
              <>
                {curtain.style === 'double_layer' && (
                  <div
                    className="absolute inset-0 bg-[#FAF7F2]/55"
                    aria-hidden="true"
                  />
                )}
                {/* Right drape */}
                <div
                  className="absolute top-0 right-0 border-l border-black/15 transition-all duration-200"
                  style={{
                    width: `${drapeWidthPct}%`,
                    height: curtain.lengthStyle === 'floor' ? '100%' : '82%',
                    backgroundColor: activeColor.hex,
                    opacity: activeStyle.opacityHint,
                    backgroundImage:
                      'repeating-linear-gradient(90deg, rgba(30,28,25,0.1) 0 2px, transparent 2px 8px)',
                  }}
                />
                {/* Left drape */}
                <div
                  className="absolute top-0 left-0 border-r border-black/15 transition-all duration-200"
                  style={{
                    width: `${drapeWidthPct}%`,
                    height: curtain.lengthStyle === 'floor' ? '100%' : '82%',
                    backgroundColor: activeColor.hex,
                    opacity: activeStyle.opacityHint,
                    backgroundImage:
                      'repeating-linear-gradient(90deg, rgba(30,28,25,0.1) 0 2px, transparent 2px 8px)',
                  }}
                />
              </>
            )}
          </div>
          {/* Curtain rod */}
          {curtain.enabled && (
            <div className="absolute top-[7%] inset-x-[7%] h-1 rounded-full bg-[#3E3A35] shadow-xs" />
          )}
        </div>
      </div>

      {/* Controls */}
      <div className={curtain.enabled ? 'space-y-6' : 'space-y-6 opacity-50 pointer-events-none'}>
        {/* Open percent slider */}
        <section>
          <SectionHeader
            title="میزان باز بودن پرده"
            subtitle="روی عرض پرده و نور طبیعی پلان اثر می‌گذارد"
          />
          <Card padding="md" className="space-y-3">
            <Slider
              label="بازشو"
              value={curtain.openPercent}
              min={0}
              max={100}
              step={5}
              valueLabel={
                curtain.openPercent === 0
                  ? 'کاملاً بسته'
                  : curtain.openPercent === 100
                  ? 'کاملاً باز'
                  : `${toPersianDigits(curtain.openPercent)}٪`
              }
              onChange={(val) => updateCurtain({ openPercent: val })}
            />
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: 'بسته', val: 0 },
                { label: 'نیمه‌باز', val: 50 },
                { label: 'باز کامل', val: 100 },
              ].map((preset) => (
                <button
                  key={preset.val}
                  type="button"
                  onClick={() => updateCurtain({ openPercent: preset.val })}
                  className={[
                    'rounded-[var(--radius-sm)] border py-1.5 text-[11px] font-medium transition-colors',
                    curtain.openPercent === preset.val
                      ? 'border-accent bg-accent-soft text-accent'
                      : 'border-border bg-surface-subtle text-ink-secondary hover:text-ink',
                  ].join(' ')}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </Card>
        </section>

        {/* Curtain style */}
        <section>
          <SectionHeader title="مدل و نوع دوخت" subtitle="هماهنگ با بافت نور و سبک فضا" />
          <div className="space-y-2">
            {CURTAIN_STYLES.map((st) => {
              const active = curtain.style === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => updateCurtain({ style: st.id })}
                  className={[
                    'w-full flex items-start gap-3 rounded-[var(--radius-md)] border p-3 text-right transition-all',
                    active
                      ? 'border-accent bg-accent-soft/45 ring-1 ring-accent/20'
                      : 'border-border bg-surface hover:border-border-strong hover:bg-surface-subtle/50',
                  ].join(' ')}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-surface-subtle border border-border text-accent">
                    <Blinds className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-ink">{st.name}</span>
                      <span className="text-[10px] text-ink-muted inline-flex items-center gap-1">
                        <Sun className="h-3 w-3 text-terracotta" />
                        {st.lightFilterLabel}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[10px] text-ink-secondary leading-relaxed">
                      {st.description}
                    </p>
                  </div>
                  {active && (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-white">
                      <Check className="h-3 w-3" strokeWidth={2.8} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Length style */}
        <section>
          <SectionHeader title="ارتفاع / قد پرده" />
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'floor' as const, label: 'قدی (تا کف)', desc: 'رسمی و مجلل' },
              { id: 'sill' as const, label: 'تا لبه پنجره', desc: 'جمع‌وجور و مدرن' },
            ].map((opt) => {
              const active = curtain.lengthStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateCurtain({ lengthStyle: opt.id })}
                  className={[
                    'rounded-[var(--radius-md)] border p-2.5 text-right transition-all',
                    active
                      ? 'border-accent bg-accent-soft text-accent'
                      : 'border-border bg-surface text-ink hover:border-border-strong',
                  ].join(' ')}
                >
                  <p className="text-xs font-bold">{opt.label}</p>
                  <p className="text-[10px] text-ink-muted mt-0.5">{opt.desc}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Color palette */}
        <section>
          <SectionHeader title="رنگ پرده" subtitle={`انتخاب فعلی: ${activeColor.name}`} />
          <div className="grid grid-cols-4 gap-y-3 gap-x-2 rounded-[var(--radius-lg)] border border-border bg-surface p-3">
            {CURTAIN_COLORS.map((color) => (
              <Swatch
                key={color.id}
                label={color.name}
                color={color.hex}
                selected={curtain.colorId === color.id}
                onClick={() => updateCurtain({ colorId: color.id })}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
