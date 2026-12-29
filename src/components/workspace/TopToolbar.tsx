// TopToolbar — workspace header. Restyled in Task 020 (S5 UI/UX redesign)
// following Agent 4's (Yousef) header language: gradient logo tile, brand
// wordmark, pill project-name input, warm sand chrome. ALL behaviour is
// unchanged from the S5 TopToolbar (same canonical actions only):
//   - project name      -> setName
//   - room/bathroom     -> setKind (previous living/bedroom kind remembered
//                          in a ref so returning to "room" restores it)
//   - autosave badge    -> project.updatedAt (canonical autosave)
//   - camera reset      -> engineSceneAdapter bridge (3D only)
//   - reset / projects / export -> workspace modals (canonical actions)
// TASK038: the brand block now links back to the landing page (`/`);
// undo/redo remains absent (canonical has no undo history; it autosaves).
import { useEffect, useRef, useSyncExternalStore } from 'react';
import {
  Armchair,
  Bath,
  Download,
  Focus,
  FolderOpen,
  LayoutGrid,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
} from 'lucide-react';
import { useRoomoraStore } from '@/store/useRoomoraStore';
import {
  getStorageStatus,
  subscribeStorageStatus,
} from '@/store/persistence/projectStorage';
import { Badge, IconButton } from '@/components/ui';
import { navigateTo } from '@/lib/router';
import type { ShellEditorMode, ShellViewportMode } from '@/integration/mohUiAdapter';
import { editorModeFromKind } from '@/integration/mohUiAdapter';
import { resetEngineView } from '@/integration/useEngineConnected';
import type { RoomKind } from '@/shared/contracts';
import { faDate } from '@/lib/utils';

export interface TopToolbarProps {
  viewportMode: ShellViewportMode;
  panelOpen: boolean;
  onTogglePanel: () => void;
  onOpenProjects: () => void;
  onOpenExport: () => void;
  onResetRequest: () => void;
}

export function TopToolbar({
  viewportMode,
  panelOpen,
  onTogglePanel,
  onOpenProjects,
  onOpenExport,
  onResetRequest,
}: TopToolbarProps) {
  const name = useRoomoraStore((s) => s.project.name);
  const kind = useRoomoraStore((s) => s.project.kind);
  const updatedAt = useRoomoraStore((s) => s.project.updatedAt);
  const setName = useRoomoraStore((s) => s.setName);
  const setKind = useRoomoraStore((s) => s.setKind);
  // Honest autosave surface (S6 Commit B): reflect the shared StorageStatus
  // instead of an unconditional success badge.
  const storageStatus = useSyncExternalStore(subscribeStorageStatus, getStorageStatus, getStorageStatus);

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
    <header className="z-30 flex shrink-0 flex-wrap items-center justify-between gap-x-2 gap-y-2 border-b border-line bg-surface/95 px-3 py-2 backdrop-blur sm:flex-nowrap sm:h-[68px] sm:gap-3 sm:px-4 sm:py-0">
      {/* Start (Right edge in RTL): panel toggle (mobile), Brand, Project Name (desktop) */}
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <span className="xl:hidden">
          <IconButton
            label={panelOpen ? 'بستن پنل تنظیمات' : 'باز کردن پنل تنظیمات'}
            size="sm"
            onClick={onTogglePanel}
          >
            {panelOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
          </IconButton>
        </span>

        <a
          href="/"
          title="بازگشت به صفحه اصلی رومورا"
          aria-label="بازگشت به صفحه اصلی رومورا"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('/');
          }}
          className="flex items-center gap-2.5 sm:gap-3 shrink-0"
        >
          <span className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#c85f3e] to-[#8a3f32] text-white shadow-warm-md">
            <Armchair className="h-5 w-5 sm:h-6 sm:w-6" />
          </span>
          <div className="hidden leading-tight md:block">
            <p className="text-xl font-bold text-inkWarm">
              رومورا{' '}
              <span className="text-sm font-medium tracking-[0.2em] text-accent" dir="ltr">
                ROOMORA
              </span>
            </p>
            <p className="text-[11px] text-inkWarm-secondary">طراحی سه‌بعدی دکوراسیون به سبک ایرانی</p>
          </div>
        </a>

        <div className="mx-1 hidden h-8 w-px bg-line md:block" aria-hidden="true" />

        <label className="hidden min-w-0 flex-1 items-center gap-2 sm:flex">
          <span className="hidden text-xs text-inkWarm-secondary lg:inline whitespace-nowrap">نام پروژه:</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-label="نام پروژه"
            placeholder="پروژه من"
            className="min-w-0 w-full max-w-[128px] rounded-xl border border-line bg-white px-2.5 py-2 text-xs sm:text-sm font-medium text-inkWarm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent-soft md:max-w-[144px] lg:max-w-[176px] lg:px-3"
          />
        </label>

        <span
          className="hidden shrink-0 lg:inline-flex"
          title={
            storageStatus.lastError
              ? storageStatus.lastError
              : updatedAt
                ? `آخرین ذخیره خودکار: ${faDate(updatedAt)}`
                : undefined
          }
        >
          {!storageStatus.persistent ? (
            <Badge tone="warning">ذخیره موقت</Badge>
          ) : storageStatus.lastError ? (
            <Badge tone="warning">خطای ذخیره</Badge>
          ) : (
            <Badge tone="success">ذخیره خودکار</Badge>
          )}
        </span>
      </div>

      {/* Center: Room / Bathroom quick mode switch (desktop/tablet lg+) */}
      <div className="hidden shrink-0 items-center rounded-full border border-line bg-white p-1 lg:flex">
        <button
          type="button"
          onClick={() => handleMode('room')}
          aria-pressed={editorMode === 'room'}
          className={[
            'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all',
            editorMode === 'room'
              ? 'bg-accent-soft font-bold text-accent shadow-warm-xs'
              : 'text-inkWarm-secondary hover:text-accent',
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
            'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all',
            editorMode === 'bathroom'
              ? 'bg-accent-soft font-bold text-accent shadow-warm-xs'
              : 'text-inkWarm-secondary hover:text-accent',
          ].join(' ')}
        >
          <Bath className="h-3.5 w-3.5" />
          <span>حمام و سرویس</span>
        </button>
      </div>

      {/* End: camera reset, reset design, projects, export */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => resetEngineView()}
          disabled={!is3D}
          title={is3D ? 'بازگرداندن نمای دوربین' : 'بازنشانی دوربین فقط در نمای سه‌بعدی فعال است'}
          aria-label="بازنشانی نمای دوربین"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-white text-inkWarm-secondary transition hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Focus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onResetRequest}
          title="بازنشانی فضا"
          aria-label="بازنشانی فضا"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-white text-inkWarm-secondary transition hover:bg-surface-subtle"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onOpenProjects}
          aria-label="پروژه‌ها"
          title="مدیریت پروژه‌ها"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-2.5 sm:px-3 text-sm font-medium text-inkWarm-secondary transition hover:bg-surface-subtle hover:text-inkWarm"
        >
          <FolderOpen className="h-4 w-4" />
          <span className="hidden sm:inline">پروژه‌ها</span>
        </button>
        <button
          type="button"
          onClick={onOpenExport}
          aria-label="خروجی تصویر"
          title="خروجی تصویر و فایل پروژه"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-accent px-2.5 sm:px-3.5 text-sm font-medium text-white shadow-warm-sm transition hover:bg-accent-hover"
        >
          <Download className="h-4 w-4" />
          <span className="hidden sm:inline">خروجی تصویر</span>
        </button>
      </div>

      {/* Mobile Row 2 (< sm): full-width project name + compact room/bathroom switch (no overlap at 390px) */}
      <div className="flex w-full min-w-0 items-center gap-2 sm:hidden">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-label="نام پروژه"
          placeholder="پروژه من"
          className="min-w-0 flex-1 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-medium text-inkWarm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent-soft"
        />
        <div
          className="flex shrink-0 items-center rounded-full border border-line bg-white p-0.5"
          role="group"
          aria-label="تغییر حالت فضا"
        >
          <button
            type="button"
            onClick={() => handleMode('room')}
            aria-pressed={editorMode === 'room'}
            className={[
              'inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium transition-all whitespace-nowrap',
              editorMode === 'room'
                ? 'bg-accent-soft font-bold text-accent'
                : 'text-inkWarm-secondary',
            ].join(' ')}
          >
            <LayoutGrid className="h-3 w-3" />
            <span>اتاق</span>
          </button>
          <button
            type="button"
            onClick={() => handleMode('bathroom')}
            aria-pressed={editorMode === 'bathroom'}
            className={[
              'inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium transition-all whitespace-nowrap',
              editorMode === 'bathroom'
                ? 'bg-accent-soft font-bold text-accent'
                : 'text-inkWarm-secondary',
            ].join(' ')}
          >
            <Bath className="h-3 w-3" />
            <span>حمام</span>
          </button>
        </div>
      </div>
    </header>
  );
}
