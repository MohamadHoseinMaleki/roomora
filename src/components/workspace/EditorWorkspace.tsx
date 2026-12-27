// EditorWorkspace — canonical host for the ported moh workspace shell
// (Task 019 / S5). Layout follows moh Task 011:
//   TopToolbar | SidePanelNav rail + panel aside (desktop) / drawer (mobile)
//              | ViewportHost (2D schematic <-> live 3D)
//              | Selected-object inspector aside (desktop)
//              | StatusBar + modals
// ALL feature state lives in the canonical Zustand store; this component
// owns only shell UI state (active tab, drawer/inspector visibility,
// viewport mode, modal visibility) which is never persisted.
// Keyboard: Ctrl/Cmd+S forces a canonical save (autosave is continuous),
// arrows nudge the selection, R rotates +45°, Delete removes — each mapped
// to a real canonical action. Moh's undo/redo shortcuts are omitted because
// the canonical store has no history (documented in TASK-019-REPORT).
import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useRoomoraStore } from '@/store/useRoomoraStore';
import { getStorageStatus } from '@/store/persistence/projectStorage';
import { saveActiveProject } from '@/store/persistence/projectLibrary';
import type { FurnitureItem } from '@/shared/contracts';
import { FURNITURE } from '@/data/furniture';
import { IconButton, ToastContainer, type ToastMessage } from '@/components/ui';
import type { EditorTabId, ShellViewportMode } from '@/integration/mohUiAdapter';
import { buildShellViewModel, normalizeDeg, shellEditToPatch } from '@/integration/mohUiAdapter';
import { useEngineConnected } from '@/integration/useEngineConnected';
import { FurniturePanel } from '@/components/panels/FurniturePanel';
import { LightingPanel } from '@/components/panels/LightingPanel';
import { TopToolbar } from './TopToolbar';
import { SidePanelNav } from './SidePanelNav';
import { StatusBar } from './StatusBar';
import { ViewportHost } from './ViewportHost';
import { WardrobeCredit } from './WardrobeCredit';
import { RoomPanel } from './panels/RoomPanel';
import { MaterialPanel } from './panels/MaterialPanel';
import { CurtainPanel } from './panels/CurtainPanel';
import { BathroomPanel } from './panels/BathroomPanel';
import { ConfirmDialog } from './modals/ConfirmDialog';
import { ExportModal } from './modals/ExportModal';
import { ProjectsModal } from './modals/ProjectsModal';

const TAB_META: Record<EditorTabId, { title: string; subtitle: string }> = {
  room: {
    title: 'اتاق و ابعاد',
    subtitle: 'انتخاب الگوهای ایرانی و تنظیم متر فضا',
  },
  materials: {
    title: 'متریال و رنگ‌ها',
    subtitle: 'دیوار، بافت، کف‌پوش و هماهنگی رنگ',
  },
  curtains: {
    title: 'پرده و پنجره',
    subtitle: 'مدل دوخت، قد، رنگ و میزان بازشو',
  },
  furniture: {
    title: 'مبلمان و دکوراتیو',
    subtitle: 'افزودن، انتخاب و مدیریت چیدمان',
  },
  lighting: {
    title: 'نورپردازی فضا',
    subtitle: 'پیش‌تنظیم‌های زمانی و تنظیم دقیق نور',
  },
  bathroom: {
    title: 'طراحی حمام و سرویس',
    subtitle: 'کاشی، روشویی، شیرآلات و کابین دوش',
  },
};

interface ConfirmState {
  title: string;
  description: string;
  confirmLabel: string;
  danger?: boolean;
  action: () => void;
}

export function EditorWorkspace() {
  const project = useRoomoraStore((s) => s.project);
  const selectedId = useRoomoraStore((s) => s.selectedId);
  const updateItem = useRoomoraStore((s) => s.updateItem);
  const removeItem = useRoomoraStore((s) => s.removeItem);
  const loadProject = useRoomoraStore((s) => s.loadProject);
  const select = useRoomoraStore((s) => s.select);
  const resetProject = useRoomoraStore((s) => s.resetProject);
  const engineConnected = useEngineConnected();

  const [activeTab, setActiveTab] = useState<EditorTabId>('room');
  const [panelOpen, setPanelOpen] = useState(false);
  const [viewportMode, setViewportMode] = useState<ShellViewportMode>('scene3d');
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const savedTimer = useRef<number | null>(null);
  const toastTimers = useRef<Map<string, number>>(new Map());
  const toastSeq = useRef(0);

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimers.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      toastTimers.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>, durationMs = 5000) => {
      const id = `ws-toast-${++toastSeq.current}`;
      setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
      const timer = window.setTimeout(() => {
        toastTimers.current.delete(id);
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, durationMs);
      toastTimers.current.set(id, timer);
      return id;
    },
    [],
  );

  // Simple single-item delete with 5-second restore action (no full undo history).
  const handleDeleteWithRestore = useCallback(
    (item: FurnitureItem) => {
      const snapshot: FurnitureItem = {
        ...item,
        position: [...item.position] as [number, number, number],
      };
      const label = FURNITURE[item.type]?.label ?? 'شیء';
      removeItem(item.id);
      const toastId = pushToast(
        {
          tone: 'info',
          title: `«${label}» حذف شد`,
          description: 'برای بازگردانی سریع روی دکمه زیر بزنید.',
          action: {
            label: 'بازگردانی',
            onClick: () => {
              const current = useRoomoraStore.getState().project;
              if (!current.furniture.some((f) => f.id === snapshot.id)) {
                loadProject({
                  ...current,
                  furniture: [...current.furniture, snapshot],
                });
                select(snapshot.id);
              }
              dismissToast(toastId);
            },
          },
        },
        6000,
      );
    },
    [removeItem, loadProject, select, pushToast, dismissToast],
  );

  const closeProjects = useCallback(() => setProjectsOpen(false), []);
  const closeExport = useCallback(() => setExportOpen(false), []);
  const closeConfirm = useCallback(() => setConfirm(null), []);

  const viewModel = buildShellViewModel(project, selectedId);
  const modalOpen = projectsOpen || exportOpen || confirm !== null;

  // Keyboard shortcuts (real canonical actions only — see header note).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (saveActiveProject(project)) {
          setSaveError(null);
          setJustSaved(true);
          if (savedTimer.current !== null) window.clearTimeout(savedTimer.current);
          savedTimer.current = window.setTimeout(() => setJustSaved(false), 2500);
        } else {
          const reason =
            getStorageStatus().lastError ??
            'ذخیره‌سازی در حافظه مرورگر انجام نشد. برای جلوگیری از از دست رفتن کار، خروجی JSON بگیرید.';
          setJustSaved(false);
          setSaveError(reason);
          pushToast(
            {
              tone: 'danger',
              title: 'خطا در ذخیره پروژه',
              description: reason,
            },
            6000,
          );
        }
        return;
      }

      if (e.key === 'Escape' && !isEditable && !modalOpen) {
        select(null);
        return;
      }

      // Never hijack browser/system shortcuts (e.g. Ctrl+R / Cmd+R reload).
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isEditable || modalOpen || !selectedId) return;
      const item = project.furniture.find((f) => f.id === selectedId);
      if (!item) return;

      const nudge = (dx: number, dz: number) =>
        updateItem(item.id, shellEditToPatch(item, { x: item.position[0] + dx, z: item.position[2] + dz }));

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        nudge(0.15, 0);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        nudge(-0.15, 0);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        nudge(0, -0.15);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        nudge(0, 0.15);
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        const deg = normalizeDeg((item.rotationY * 180) / Math.PI + (e.shiftKey ? -45 : 45));
        updateItem(item.id, shellEditToPatch(item, { rotationDeg: deg }));
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        handleDeleteWithRestore(item);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, selectedId, select, updateItem, handleDeleteWithRestore, pushToast, modalOpen]);

  useEffect(() => {
    const timers = toastTimers.current;
    return () => {
      if (savedTimer.current !== null) window.clearTimeout(savedTimer.current);
      timers.forEach((t) => window.clearTimeout(t));
      timers.clear();
    };
  }, []);

  const requestResetDesign = () =>
    setConfirm({
      title: 'بازنشانی طراحی فعلی؟',
      description:
        'ابعاد، متریال‌ها، پرده و چیدمان فعلی به تنظیمات پیش‌فرض برمی‌گردد و ذخیره خودکار هم بازنویسی می‌شود. برای نگه‌داشتن کار فعلی ابتدا از «پروژه‌ها» خروجی JSON بگیرید.',
      confirmLabel: 'بازنشانی',
      danger: true,
      action: () => resetProject(),
    });

  const renderPanelContent = () => {
    switch (activeTab) {
      case 'room':
        return <RoomPanel />;
      case 'materials':
        return <MaterialPanel />;
      case 'curtains':
        return <CurtainPanel />;
      case 'furniture':
        return (
          <div className="space-y-4">
            <FurniturePanel />
            <WardrobeCredit type="wardrobe" />
          </div>
        );
      case 'lighting':
        return <LightingPanel />;
      case 'bathroom':
        return <BathroomPanel />;
    }
  };

  const meta = TAB_META[activeTab];

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-canvas text-inkWarm">
      <TopToolbar
        viewportMode={viewportMode}
        panelOpen={panelOpen}
        onTogglePanel={() => setPanelOpen((v) => !v)}
        onOpenProjects={() => setProjectsOpen(true)}
        onOpenExport={() => setExportOpen(true)}
        onResetRequest={requestResetDesign}
      />

      {/* Main Editor Body — RTL: Start edge (Right) holds Navigation Rail & Configuration Panel */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Desktop Persistent Side Rail + Panel */}
        <div className="z-20 hidden min-h-0 shrink-0 shadow-warm-md xl:flex">
          <SidePanelNav activeTab={activeTab} onSelect={setActiveTab} />
          <aside
            aria-label="پنل تنظیمات طراحی"
            className="flex w-[348px] shrink-0 flex-col border-l border-line bg-surface min-h-0"
          >
            <div className="shrink-0 border-b border-line px-4 py-3.5">
              <h2 className="text-sm font-bold text-inkWarm">{meta.title}</h2>
              <p className="mt-0.5 text-[11px] text-inkWarm-muted">{meta.subtitle}</p>
            </div>
            <div className="scroll-thin min-h-0 flex-1 overflow-y-auto p-4">{renderPanelContent()}</div>
          </aside>
        </div>

        {/* Tablet / Mobile Slide-over Drawer (absolute inside body so it always aligns below TopToolbar) */}
        {panelOpen && (
          <div className="absolute inset-0 z-40 flex xl:hidden">
            <div
              className="absolute inset-0 bg-[#1e1c19]/30 backdrop-blur-[1px]"
              onClick={() => setPanelOpen(false)}
              aria-hidden="true"
            />
            <aside
              aria-label="پنل تنظیمات طراحی"
              className="relative z-10 flex h-full w-[min(360px,92vw)] flex-col border-l border-line bg-surface shadow-warm-lg animate-fade-up"
            >
              <SidePanelNav
                activeTab={activeTab}
                onSelect={(tab) => {
                  setActiveTab(tab);
                }}
                orientation="horizontal"
              />
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-4 py-3">
                <div>
                  <h2 className="text-sm font-bold text-inkWarm">{meta.title}</h2>
                  <p className="mt-0.5 text-[10px] text-inkWarm-muted">{meta.subtitle}</p>
                </div>
                <IconButton label="بستن پنل" size="sm" onClick={() => setPanelOpen(false)}>
                  <X className="h-4 w-4" />
                </IconButton>
              </div>
              <div className="scroll-thin min-h-0 flex-1 overflow-y-auto p-4">{renderPanelContent()}</div>
            </aside>
          </div>
        )}

        {/* Expansive Center Viewport Integration Area */}
        <ViewportHost
          mode={viewportMode}
          onModeChange={setViewportMode}
          onDeleteItem={handleDeleteWithRestore}
        />

        {/* Selected-object Inspector: unified floating card (Task 021),
            rendered by ViewportHost via InspectorSlot in both view modes.
            Placement seam lives in workspace/inspector/InspectorSlot.tsx —
            relocating it later touches that wrapper only, never the store. */}

      </div>

      <StatusBar
        viewModel={viewModel}
        is3DConnected={engineConnected && viewportMode === 'scene3d'}
        updatedAt={project.updatedAt}
        justSaved={justSaved}
        saveError={saveError}
      />

      {/* Transient feedback & simple single-item delete restore toast */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Global Editor Modals */}
      <ProjectsModal open={projectsOpen} onClose={closeProjects} />
      <ExportModal open={exportOpen} onClose={closeExport} />
      {confirm && (
        <ConfirmDialog
          open
          title={confirm.title}
          description={confirm.description}
          confirmLabel={confirm.confirmLabel}
          danger={confirm.danger}
          onConfirm={confirm.action}
          onClose={closeConfirm}
        />
      )}
    </div>
  );
}
