import type { ReactNode } from 'react';

export interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  compact?: boolean;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={[
        'flex flex-col items-center justify-center text-center rounded-[var(--radius-lg)] border border-dashed border-border-strong bg-surface-subtle/50',
        compact ? 'px-4 py-7' : 'px-6 py-12',
      ].join(' ')}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-surface border border-border text-ink-muted shadow-[var(--shadow-xs)]">
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      <p className="mt-1 max-w-xs text-xs text-ink-secondary leading-relaxed">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
