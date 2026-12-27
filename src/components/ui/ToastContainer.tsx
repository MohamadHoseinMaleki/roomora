import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from 'lucide-react';
// Canonical toast shape (Task 018): the source stack's contracts module is
// not adopted; this mirrors the fields ToastContainer renders.
export interface ToastMessage {
  id: string;
  tone: 'success' | 'info' | 'warning' | 'danger';
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

const toneMeta = {
  success: {
    icon: CheckCircle2,
    className: 'border-success/25 bg-surface text-inkWarm',
    iconColor: 'text-success',
  },
  info: {
    icon: Info,
    className: 'border-accent-border bg-surface text-inkWarm',
    iconColor: 'text-accent',
  },
  warning: {
    icon: AlertTriangle,
    className: 'border-warning/30 bg-surface text-inkWarm',
    iconColor: 'text-warning',
  },
  danger: {
    icon: AlertCircle,
    className: 'border-danger/30 bg-surface text-inkWarm',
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
              'pointer-events-auto flex items-start gap-3 rounded-lg border p-3.5 shadow-warm-md animate-fade-up',
              meta.className,
            ].join(' ')}
          >
            <Icon className={`h-[18px] w-[18px] shrink-0 mt-0.5 ${meta.iconColor}`} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-inkWarm">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-[11px] text-inkWarm-secondary leading-relaxed">
                  {toast.description}
                </p>
              )}
              {toast.action && (
                <button
                  type="button"
                  onClick={toast.action.onClick}
                  className="mt-2 inline-flex items-center rounded-md border border-accent-border bg-accent-soft px-2.5 py-1 text-[11px] font-bold text-accent transition hover:bg-accent hover:text-white"
                >
                  {toast.action.label}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="بستن پیام"
              className="rounded-md p-1 text-inkWarm-secondary hover:bg-surface-subtle hover:text-inkWarm transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
