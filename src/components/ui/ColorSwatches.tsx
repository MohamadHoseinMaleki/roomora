import { Check } from 'lucide-react';

// Canonical colour-swatch group (Task 018 S4). The moh kit's Swatch is a
// single labelled tile; panels need this compact hex-group + custom colour
// picker, so the established ui.tsx implementation (DS v2 since S3) is
// preserved here as the group primitive.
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
            aria-pressed={active}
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
