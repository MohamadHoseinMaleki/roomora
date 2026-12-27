import { Loader2 } from 'lucide-react';

export interface LoadingStateProps {
  title?: string;
  description?: string;
}

export function LoadingState({
  title = 'در حال آماده‌سازی صحنه…',
  description = 'مدل‌ها و متریال‌ها در حال بارگذاری هستند.',
}: LoadingStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center text-center px-6 py-12 h-full"
      role="status"
      aria-live="polite"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft border border-accent-border text-accent">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
      <h3 className="text-sm font-semibold text-inkWarm">{title}</h3>
      <p className="mt-1 max-w-xs text-xs text-inkWarm-secondary leading-relaxed">{description}</p>
    </div>
  );
}
