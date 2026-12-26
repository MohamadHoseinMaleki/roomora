import { useState } from 'react';
import { FolderKanban, Ruler, Sofa, SunDim } from 'lucide-react';
import { RoomPanel } from './panels/RoomPanel';
import { FurniturePanel } from './panels/FurniturePanel';
import { LightingPanel } from './panels/LightingPanel';
import { ProjectPanel } from './panels/ProjectPanel';

type TabId = 'room' | 'furniture' | 'lighting' | 'project';

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'room', label: 'اتاق', icon: <Ruler size={16} /> },
  { id: 'furniture', label: 'مبلمان', icon: <Sofa size={16} /> },
  { id: 'lighting', label: 'نور', icon: <SunDim size={16} /> },
  { id: 'project', label: 'پروژه', icon: <FolderKanban size={16} /> },
];

export function ControlPanel() {
  const [tab, setTab] = useState<TabId>('room');

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface/60">
      <nav className="grid grid-cols-4 gap-1 border-b border-line p-2" aria-label="بخش‌های کنترل">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex flex-col items-center gap-1 rounded-xl px-2 py-2.5 text-[11px] font-semibold transition ${
              tab === t.id
                ? 'bg-accent text-white shadow-warm-sm'
                : 'text-inkWarm-secondary hover:bg-surface-muted hover:text-inkWarm'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </nav>
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto p-3 lg:p-4">
        {tab === 'room' && <RoomPanel />}
        {tab === 'furniture' && <FurniturePanel />}
        {tab === 'lighting' && <LightingPanel />}
        {tab === 'project' && <ProjectPanel />}
      </div>
    </div>
  );
}
