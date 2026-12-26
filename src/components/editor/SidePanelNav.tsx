import type { ComponentType } from 'react';
import { Armchair, Bath, Blinds, Box, Palette, Sun } from 'lucide-react';
import type { EditorTabId } from '../../contracts';

interface NavItem {
  id: EditorTabId;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'room', label: 'اتاق', icon: Box },
  { id: 'materials', label: 'متریال', icon: Palette },
  { id: 'curtains', label: 'پرده', icon: Blinds },
  { id: 'furniture', label: 'مبلمان', icon: Armchair },
  { id: 'lighting', label: 'نورپردازی', icon: Sun },
  { id: 'bathroom', label: 'حمام', icon: Bath },
];

export interface SidePanelNavProps {
  activeTab: EditorTabId;
  onSelect: (tab: EditorTabId) => void;
  orientation?: 'vertical' | 'horizontal';
}

export function SidePanelNav({
  activeTab,
  onSelect,
  orientation = 'vertical',
}: SidePanelNavProps) {
  if (orientation === 'horizontal') {
    return (
      <nav
        aria-label="بخش‌های ویرایشگر"
        className="flex items-center justify-around gap-1 border-b border-border bg-surface px-2 py-1.5"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={active ? 'page' : undefined}
              className={[
                'flex flex-col items-center justify-center gap-0.5 rounded-[var(--radius-sm)] px-2.5 py-1.5 text-[10px] font-medium transition-colors flex-1',
                active
                  ? 'bg-accent-soft text-accent'
                  : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink',
              ].join(' ')}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    );
  }

  return (
    <nav
      aria-label="ابزارهای طراحی"
      className="flex flex-col items-center gap-1.5 w-[68px] shrink-0 border-l border-border bg-surface py-3 px-1.5"
    >
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            aria-current={active ? 'page' : undefined}
            className={[
              'group relative flex flex-col items-center justify-center gap-1 w-full rounded-[var(--radius-md)] py-2.5 px-1 text-[10px] font-medium transition-all duration-150',
              active
                ? 'bg-accent-soft text-accent'
                : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink',
            ].join(' ')}
          >
            {active && (
              <span
                aria-hidden="true"
                className="absolute right-0 top-2.5 bottom-2.5 w-[3px] rounded-l-full bg-accent"
              />
            )}
            <Icon className="h-[18px] w-[18px] transition-transform duration-150 group-hover:scale-105" />
            <span className="leading-none">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
