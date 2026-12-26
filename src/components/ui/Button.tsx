import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  iconStart?: ReactNode;
  iconEnd?: ReactNode;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-white hover:bg-accent-hover shadow-[var(--shadow-xs)] active:scale-[0.99] border border-transparent',
  secondary:
    'bg-surface-subtle text-ink hover:bg-surface-muted border border-border/80',
  outline:
    'bg-surface text-ink hover:bg-surface-subtle border border-border-strong/80',
  ghost:
    'bg-transparent text-ink-secondary hover:bg-surface-subtle hover:text-ink border border-transparent',
  danger:
    'bg-danger text-white hover:brightness-95 border border-transparent shadow-[var(--shadow-xs)]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-[var(--radius-sm)]',
  md: 'h-10 px-4 text-sm gap-2 rounded-[var(--radius-md)]',
  lg: 'h-12 px-6 text-sm gap-2.5 rounded-[var(--radius-md)]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  iconStart,
  iconEnd,
  fullWidth = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  const hasDisplayOverride = /(^|\s)(hidden|flex|grid|block|inline-block|inline-flex)(\s|$)/.test(
    className
  );

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={[
        hasDisplayOverride ? '' : 'inline-flex',
        'items-center justify-center font-medium transition-all duration-150 whitespace-nowrap select-none',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        iconStart && <span className="shrink-0 flex items-center">{iconStart}</span>
      )}
      {children && <span>{children}</span>}
      {!loading && iconEnd && <span className="shrink-0 flex items-center">{iconEnd}</span>}
    </button>
  );
}
