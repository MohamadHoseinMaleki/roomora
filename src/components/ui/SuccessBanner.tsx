import type { ReactNode } from 'react';
import { CheckCircle2 } from 'lucide-react';

export interface SuccessBannerProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function SuccessBanner({ title, description, action }: SuccessBannerProps) {
  return (
    <div
      role="status"
      className="flex items-start gap-2.5 rounded-md border border-success/25 bg-success-soft/75 p-3 text-right"
    >
      <CheckCircle2 className="h-[18px] w-[18px] shrink-0 text-success mt-0.5" />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-inkWarm">{title}</p>
        {description && (
          <p className="mt-0.5 text-[11px] text-inkWarm-secondary leading-relaxed">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
