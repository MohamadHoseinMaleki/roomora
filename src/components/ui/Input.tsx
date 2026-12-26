import type { InputHTMLAttributes, ReactNode } from 'react';
import { useId } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  iconStart?: ReactNode;
}

export function Input({
  label,
  helperText,
  iconStart,
  className = '',
  id,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-medium text-ink">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {iconStart && (
          <span className="pointer-events-none absolute right-3 text-ink-muted flex items-center">
            {iconStart}
          </span>
        )}
        <input
          id={inputId}
          className={[
            'h-10 w-full rounded-[var(--radius-md)] border border-border bg-surface text-sm text-ink placeholder:text-ink-muted/80',
            'transition-colors duration-150 hover:border-border-strong focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent-soft',
            iconStart ? 'pr-9 pl-3' : 'px-3',
            className,
          ].join(' ')}
          {...props}
        />
      </div>
      {helperText && <p className="text-[11px] text-ink-muted">{helperText}</p>}
    </div>
  );
}
