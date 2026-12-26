import type { ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';

export interface ErrorStateProps {
  title?: string;
  description: string;
  action?: ReactNode;
  compact?: boolean;
}

export function ErrorState({
  title = 'خطایی رخ داد',
  description,
  action,
  compact = false,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={[
        'flex flex-col items-center justify-center text-center rounded-[var(--radius-lg)] border border-danger/25 bg-danger-soft/55',
        compact ? 'px-4 py-6' : 'px-6 py-10',
      ].join(' ')}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-surface border border-danger/25 text-danger shadow-[var(--shadow-xs)]">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h3 className="text-sm font-bold text-ink">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-ink-secondary leading-relaxed">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
