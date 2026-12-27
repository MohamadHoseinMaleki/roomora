import type { ReactNode } from 'react';

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function SectionHeader({ title, subtitle, action }: SectionHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-2 mb-3">
      <div>
        <h3 className="text-xs font-bold text-inkWarm">{title}</h3>
        {subtitle && <p className="mt-0.5 text-[11px] text-inkWarm-secondary">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
