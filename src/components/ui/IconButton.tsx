import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  active?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'subtle' | 'danger' | 'accent';
  children: ReactNode;
}

const sizeMap = {
  sm: 'h-8 w-8 rounded-[var(--radius-sm)]',
  md: 'h-9 w-9 rounded-[var(--radius-md)]',
  lg: 'h-10 w-10 rounded-[var(--radius-md)]',
};

export function IconButton({
  label,
  active = false,
  size = 'md',
  variant = 'default',
  className = '',
  children,
  type = 'button',
  ...props
}: IconButtonProps) {
  const variantClass = active
    ? 'bg-accent-soft text-accent border-accent-border'
    : variant === 'danger'
    ? 'bg-transparent text-ink-secondary hover:bg-danger-soft hover:text-danger border-transparent'
    : variant === 'accent'
    ? 'bg-accent text-white hover:bg-accent-hover border-transparent'
    : variant === 'subtle'
    ? 'bg-surface-subtle text-ink-secondary hover:bg-surface-muted hover:text-ink border-transparent'
    : 'bg-transparent text-ink-secondary hover:bg-surface-subtle hover:text-ink border-transparent';

  const hasDisplayOverride = /(^|\s)(hidden|flex|grid|block|inline-block|inline-flex)(\s|$)/.test(
    className
  );

  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={[
        hasDisplayOverride ? '' : 'inline-flex',
        'items-center justify-center border transition-all duration-150 shrink-0',
        'disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none',
        sizeMap[size],
        variantClass,
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </button>
  );
}
