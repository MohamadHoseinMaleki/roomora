import { Check } from 'lucide-react';

export interface SwatchProps {
  label: string;
  subtitle?: string;
  color: string;
  secondaryColor?: string;
  selected?: boolean;
  onClick: () => void;
  layout?: 'compact' | 'tile';
}

function isDarkColor(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return r * 0.299 + g * 0.587 + b * 0.114 < 145;
}

export function Swatch({
  label,
  subtitle,
  color,
  secondaryColor,
  selected = false,
  onClick,
  layout = 'compact',
}: SwatchProps) {
  const checkColor = isDarkColor(color) ? 'text-white' : 'text-ink';
  const background = secondaryColor
    ? `linear-gradient(135deg, ${color} 0%, ${color} 56%, ${secondaryColor} 100%)`
    : color;

  if (layout === 'tile') {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={selected}
        className={[
          'group flex items-center gap-2.5 rounded-[var(--radius-md)] border p-2 text-right transition-all duration-150 w-full',
          selected
            ? 'border-accent bg-accent-soft/50 ring-1 ring-accent/20'
            : 'border-border bg-surface hover:border-border-strong hover:bg-surface-subtle/60',
        ].join(' ')}
      >
        <span
          className="relative h-9 w-9 shrink-0 rounded-[9px] border border-black/10 shadow-inner flex items-center justify-center"
          style={{ background }}
        >
          {selected && <Check className={`h-4 w-4 ${checkColor}`} strokeWidth={2.6} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-medium text-ink">{label}</span>
          {subtitle && (
            <span className="block truncate text-[10px] text-ink-muted mt-0.5">{subtitle}</span>
          )}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      title={label}
      className="group flex flex-col items-center gap-1.5 text-center"
    >
      <span
        className={[
          'relative flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-150',
          selected
            ? 'border-accent ring-2 ring-accent/30 scale-105'
            : 'border-black/12 group-hover:scale-105 group-hover:border-border-strong',
        ].join(' ')}
        style={{ background }}
      >
        {selected && <Check className={`h-4 w-4 ${checkColor}`} strokeWidth={2.6} />}
      </span>
      <span
        className={[
          'text-[10px] leading-tight line-clamp-1 max-w-[60px]',
          selected ? 'font-semibold text-accent' : 'text-ink-secondary',
        ].join(' ')}
      >
        {label}
      </span>
    </button>
  );
}
