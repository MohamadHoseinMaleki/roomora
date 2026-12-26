import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import { faNum } from '@/lib/utils';

export function Section({
  title,
  icon,
  children,
  hint,
}: {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <div className="mb-3 flex items-center gap-2">
        {icon && <span className="text-accent">{icon}</span>}
        <h3 className="text-sm font-bold text-inkWarm">{title}</h3>
      </div>
      {hint && <p className="-mt-1.5 mb-3 text-[11px] leading-5 text-inkWarm-secondary">{hint}</p>}
      {children}
    </section>
  );
}

export function SliderRow({
  label,
  value,
  min,
  max,
  step = 0.05,
  unit = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  const decimals = step >= 1 ? 0 : 2;
  return (
    <div className="mb-3 last:mb-0">
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="text-inkWarm-secondary">{label}</span>
        <span className="tnum rounded-md bg-surface-subtle px-2 py-0.5 font-semibold text-accent">
          {faNum(value, decimals)}
          {unit ? <span className="mr-1 text-[10px] text-inkWarm-secondary">{unit}</span> : null}
        </span>
      </div>
      <div dir="ltr">
        <input
          type="range"
          className="w-full"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      </div>
    </div>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  hint?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between rounded-xl px-1 py-1.5 text-right transition hover:bg-surface-subtle"
    >
      <span>
        <span className="block text-xs font-medium text-inkWarm">{label}</span>
        {hint && <span className="mt-0.5 block text-[10px] leading-4 text-inkWarm-secondary">{hint}</span>}
      </span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-accent' : 'bg-line-strong'}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-0.5' : 'left-[22px]'}`}
        />
      </span>
    </button>
  );
}

export function MaterialChips<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="mb-3 flex flex-wrap gap-1.5">
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
            value === opt.id
              ? 'bg-accent text-white shadow-warm-sm'
              : 'bg-surface-subtle text-inkWarm-secondary hover:bg-surface-muted'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export function ColorSwatches({
  colors,
  value,
  onChange,
}: {
  colors: string[];
  value: string;
  onChange: (c: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {colors.map((color) => {
        const active = value.toLowerCase() === color.toLowerCase();
        return (
          <button
            key={color}
            type="button"
            title={color}
            onClick={() => onChange(color)}
            className={`flex h-8 w-8 items-center justify-center rounded-lg border-2 transition ${
              active ? 'border-accent scale-110' : 'border-line hover:scale-105'
            }`}
            style={{ backgroundColor: color }}
          >
            {active && <Check size={14} className="text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" />}
          </button>
        );
      })}
      <label
        className="relative flex h-8 items-center gap-1.5 rounded-lg border border-dashed border-line-strong bg-surface-subtle px-2 text-[11px] text-inkWarm-secondary hover:bg-surface-muted"
        title="رنگ دلخواه"
      >
        <input
          type="color"
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <span className="h-4 w-4 rounded" style={{ backgroundColor: value }} />
        رنگ دلخواه
      </label>
    </div>
  );
}

export function SegButtons({
  options,
  value,
  onChange,
}: {
  options: { id: string; label: string; icon?: ReactNode }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex rounded-xl bg-surface-subtle p-1">
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium transition ${
            value === opt.id ? 'bg-accent text-white shadow' : 'text-inkWarm-secondary hover:bg-surface-muted'
          }`}
        >
          {opt.icon}
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export function ActionButton({
  children,
  onClick,
  variant = 'default',
  className = '',
}: {
  children: ReactNode;
  onClick: () => void;
  variant?: 'default' | 'primary' | 'danger' | 'ghost';
  className?: string;
}) {
  const styles =
    variant === 'primary'
      ? 'bg-accent text-white hover:bg-accent-hover shadow-warm-sm'
      : variant === 'danger'
        ? 'bg-danger-soft text-danger hover:bg-danger-soft border border-danger/30'
        : variant === 'ghost'
          ? 'text-inkWarm-secondary hover:bg-surface-muted'
          : 'bg-surface-subtle text-inkWarm hover:bg-surface-muted border border-line';
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${styles} ${className}`}
    >
      {children}
    </button>
  );
}
