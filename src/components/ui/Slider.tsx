import { useId } from 'react';

export interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  valueLabel: string;
  helperText?: string;
  onChange: (value: number) => void;
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 0.1,
  valueLabel,
  helperText,
  onChange,
}: SliderProps) {
  const id = useId();
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-inkWarm">
          {label}
        </label>
        <span className="rounded-md bg-surface-subtle border border-line px-2 py-0.5 text-[11px] font-semibold text-accent tabular-nums">
          {valueLabel}
        </span>
      </div>
      <div className="relative flex items-center">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full"
          style={{
            background: `linear-gradient(to left, var(--color-accent) 0%, var(--color-accent) ${percentage}%, var(--color-surface-muted) ${percentage}%, var(--color-surface-muted) 100%)`,
          }}
        />
      </div>
      {helperText && <p className="text-[11px] text-inkWarm-secondary">{helperText}</p>}
    </div>
  );
}
