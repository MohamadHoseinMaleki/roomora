import type { ReactNode } from 'react';

// Canonical section card (Task 018 S4). The Task 011 kit has no section-card
// equivalent (SectionHeader is only a heading row), so this preserves the
// established ui.tsx API/styling — already on DS v2 tokens since S3.
export function Section({
  title,
  icon,
  children,
  hint,
}: {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <section className="rounded-2xl border border-line bg-white p-4 shadow-warm-sm">
      <div className="mb-3 flex items-center gap-2">
        {icon && <span className="text-accent">{icon}</span>}
        <h3 className="text-sm font-bold text-inkWarm">{title}</h3>
      </div>
      {hint && <p className="-mt-1.5 mb-3 text-[11px] leading-5 text-inkWarm-secondary">{hint}</p>}
      {children}
    </section>
  );
}
