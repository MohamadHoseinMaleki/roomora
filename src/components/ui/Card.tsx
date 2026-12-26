import type { HTMLAttributes, ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  selected?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const padMap = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

export function Card({
  interactive = false,
  selected = false,
  padding = 'md',
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={[
        'rounded-[var(--radius-lg)] bg-surface border transition-all duration-150',
        selected
          ? 'border-accent ring-1 ring-accent/25 shadow-[var(--shadow-sm)]'
          : 'border-border shadow-[var(--shadow-xs)]',
        interactive && !selected ? 'hover:border-border-strong hover:shadow-[var(--shadow-sm)]' : '',
        padMap[padding],
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}
