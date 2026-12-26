// TopToolbar — ported from moh Task 011 (components/editor/TopToolbar) in
// Task 019 (S5), rewired to canonical store actions only:
//   - project name      -> setName
//   - room/bathroom     -> setKind (previous living/bedroom kind remembered
//                          in a ref so returning to "room" restores it)
//   - autosave badge    -> project.updatedAt (canonical autosave; moh's
//                          manual save/dirty state does not exist here)
//   - camera reset      -> engineSceneAdapter.resetEngineView (3D only)
//   - reset / projects / export -> workspace modals (canonical actions)
// Moh's back-to-home, undo/redo and manual-save controls are intentionally
// absent: canonical has no home view, no undo history and autosaves —
// rendering them would be fake controls.
import { useEffect, useRef } from 'react';
import {
  Bath,
  Download,
  Focus,
  FolderOpen,
  LayoutGrid,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
} from 'lucide-react';
import { useRoomoraStore } from '@/store/useRoomoraStore';
import { Badge, IconButton } from '@/components/ui';
import type { ShellEditorMode, ShellViewportMode } from '@/integration/mohUiAdapter';
import { editorModeFromKind } from '@/integration/mohUiAdapter';
import { resetEngineView } from '@/integration/useEngineConnected';
import type { RoomKind } from '@/shared/contracts';
import { faDate } from '@/lib/utils';

export interface TopToolbarProps {
  viewportMode: ShellViewportMode;
  panelOpen: boolean;
  onTogglePanel: () => void;
  inspectorOpen: boolean;
  onToggleInspector: () => void;
  onOpenProjects: () => void;
  onOpenExport: () => void;
  onResetRequest: () => void;
}

export function TopToolbar({
  viewportMode,
  panelOpen,
  onTogglePanel,
  inspectorOpen,
  onToggleInspector,
  onOpenProjects,
  onOpenExport,
  onResetRequest,
}: TopToolbarProps) {
  const name = useRoomoraStore((s) => s.project.name);
  const kind = useRoomoraStore((s) => s.project.kind);
  const updatedAt = useRoomoraStore((s) => s.project.updatedAt);
  const setName = useRoomoraStore((s) => s.setName);
  const setKind = useRoomoraStore((s) => s.setKind);

  const editorMode = editorModeFromKind(kind);
  const lastRoomKind = useRef<RoomKind>('living');
  useEffect(() => {
    if (kind === 'living' || kind === 'bedroom') lastRoomKind.current = kind;
  }, [kind]);

  const handleMode = (mode: ShellEditorMode) => {
    if (mode === 'bathroom') setKind('bathroom');
    else setKind(lastRoomKind.current);
  };

  const is3D = viewportMode === 'scene3d';

  return (
    <header className="z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-line bg-surface/95 px-2.5 backdrop-blur-sm sm:px-4">
      {/* Start (Right edge in RTL): panel toggle (mobile), Brand, Project Name */}
      <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
        <span className="xl:hidden">
          <IconButton
            label={panelOpen ? 'بستن پنل تنظیمات' : 'باز کردن پنل تنظیمات'}
            size="sm"
            onClick={onTogglePanel}
          >
            {panelOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
          </IconButton>
        </span>

        <div className="hidden h-5 w-px bg-line sm:block" aria-hidden="true" />

        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-white shadow-warm-xs">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-9.5Z" />
            </svg>
          </div>
          <span className="text-sm font-bold tracking-tight text-inkWarm">رومورا</span>
        </div>

        <div className="relative flex min-w-0 max-w-[140px] items-center sm:max-w-[210px] md:max-w-[250px]">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-label="نام پروژه"
            className="w-full truncate rounded-sm border border-transparent bg-transparent px-2 py-1 text-xs font-semibold text-inkWarm transition-colors hover:border-line hover:bg-surface-subtle focus:border-accent focus:bg-surface focus:outline-none sm:text-sm"
          />
        </div>

        <span
          className="hidden shrink-0 lg:inline-flex"
          title={updatedAt ? `آخرین ذخیره خودکار: ${faDate(updatedAt)}` : undefined}
        >
          <Badge tone="success">ذخیره خودکار</Badge>
        </span>
      </div>

      {/* Center: Room / Bathroom quick mode switch */}
      <div className="hidden shrink-0 items-center rounded-md border border-line/80 bg-surface-subtle p-0.5 lg:flex">
        <button
          type="button"
          onClick={() => handleMode('room')}
          aria-pressed={editorMode === 'room'}
          className={[
            'inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-all',
            editorMode === 'room'
              ? 'bg-surface text-inkWarm shadow-warm-xs'
              : 'text-inkWarm-secondary hover:text-inkWarm',
          ].join(' ')}
        >
          <LayoutGrid className="h-3.5 w-3.5" />
          <span>طراحی اتاق</span>
        </button>
        <button
          type="button"
          onClick={() => handleMode('bathroom')}
          aria-pressed={editorMode === 'bathroom'}
          className={[
            'inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-all',
            editorMode === 'bathroom'
              ? 'bg-surface text-inkWarm shadow-warm-xs'
              : 'text-inkWarm-secondary hover:text-inkWarm',
          ].join(' ')}
        >
          <Bath className="h-3.5 w-3.5" />
          <span>حمام و سرویس</span>
        </button>
      </div>

      {/* End: camera reset, reset design, projects, export, inspector toggle */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <IconButton
          label="بازنشانی نمای دوربین"
          size="sm"
          disabled={!is3D}
          title={is3D ? 'بازنشانی نمای دوربین' : 'بازنشانی دوربین فقط در نمای سه‌بعدی فعال است'}
          onClick={() => resetEngineView()}
        >
          <Focus className="h-4 w-4" />
        </IconButton>
        <IconButton label="بازنشانی فضا" size="sm" onClick={onResetRequest}>
          <RotateCcw className="h-4 w-4" />
        </IconButton>
        <button
          type="button"
          onClick={onOpenProjects}
          className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-inkWarm-secondary transition hover:bg-surface-subtle hover:text-inkWarm"
        >
          <FolderOpen className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">پروژه‌ها</span>
        </button>
        <button
          type="button"
          onClick={onOpenExport}
          aria-label="خروجی تصویر"
          title="خروجی تصویر و فایل پروژه"
          className="inline-flex items-center gap-1.5 rounded-md bg-accent px-2.5 py-1.5 text-xs font-medium text-white shadow-warm-xs transition hover:bg-accent-hover"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">خروجی تصویر</span>
        </button>
        <span className="hidden lg:inline-flex">
          <IconButton
            label={inspectorOpen ? 'بستن پنل مشخصات شیء' : 'باز کردن پنل مشخصات شیء'}
            size="sm"
            onClick={onToggleInspector}
          >
            {inspectorOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
          </IconButton>
        </span>
      </div>
    </header>
  );
}
