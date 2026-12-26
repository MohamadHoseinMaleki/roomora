import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from 'lucide-react';
import type { ToastMessage } from '../../contracts';

export interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

const toneMeta = {
  success: {
    icon: CheckCircle2,
    className: 'border-success/25 bg-surface text-ink',
    iconColor: 'text-success',
  },
  info: {
    icon: Info,
    className: 'border-accent-border bg-surface text-ink',
    iconColor: 'text-accent',
  },
  warning: {
    icon: AlertTriangle,
    className: 'border-warning/30 bg-surface text-ink',
    iconColor: 'text-warning',
  },
  danger: {
    icon: AlertCircle,
    className: 'border-danger/30 bg-surface text-ink',
    iconColor: 'text-danger',
  },
};

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-12 left-4 sm:left-5 z-[60] flex flex-col gap-2.5 w-[min(360px,calc(100vw-2rem))] pointer-events-none"
    >
      {toasts.map((toast) => {
        const meta = toneMeta[toast.tone];
        const Icon = meta.icon;
        return (
          <div
            key={toast.id}
            role="status"
            className={[
              'pointer-events-auto flex items-start gap-3 rounded-[var(--radius-lg)] border p-3.5 shadow-[var(--shadow-md)] animate-fade-up',
              meta.className,
            ].join(' ')}
          >
            <Icon className={`h-4.5 w-4.5 shrink-0 mt-0.5 ${meta.iconColor}`} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-ink">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-[11px] text-ink-secondary leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="بستن پیام"
              className="rounded-md p-1 text-ink-muted hover:bg-surface-subtle hover:text-ink transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
