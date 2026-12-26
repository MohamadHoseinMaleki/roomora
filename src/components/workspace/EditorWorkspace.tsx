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
import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useRoomoraStore } from '@/store/useRoomoraStore';
import { saveStoredProject } from '@/store/persistence/projectStorage';
import { IconButton } from '@/components/ui';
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
import { SelectedObjectPanel } from './panels/SelectedObjectPanel';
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
  const resetProject = useRoomoraStore((s) => s.resetProject);
  const engineConnected = useEngineConnected();

  const [activeTab, setActiveTab] = useState<EditorTabId>('room');
  const [panelOpen, setPanelOpen] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [viewportMode, setViewportMode] = useState<ShellViewportMode>('scene3d');
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const savedTimer = useRef<number | null>(null);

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
        if (saveStoredProject(project)) {
          setJustSaved(true);
          if (savedTimer.current !== null) window.clearTimeout(savedTimer.current);
          savedTimer.current = window.setTimeout(() => setJustSaved(false), 2500);
        }
        return;
      }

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
        const deg = normalizeDeg((item.rotationY * 180) / Math.PI + 45);
        updateItem(item.id, shellEditToPatch(item, { rotationDeg: deg }));
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        removeItem(item.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, selectedId, updateItem, removeItem, modalOpen]);

  useEffect(
    () => () => {
      if (savedTimer.current !== null) window.clearTimeout(savedTimer.current);
    },
    [],
  );

  const requestResetDesign = () =>
    setConfirm({
      title: 'بازنشانی طراحی فعلی؟',
      description:
        'ابعاد، متریال‌ها، پرده و چیدمان فعلی به تنظیمات پیش‌فرض برمی‌گردد و ذخیره خودکار هم بازنویسی می‌شود. برای نگه‌داشتن کار فعلی ابتدا از «پروژه‌ها» خروجی JSON بگیرید.',
      confirmLabel: 'بازنشانی',
      danger: true,
      action: () => resetProject(),
    });

  const requestNewProject = () =>
    setConfirm({
      title: 'ایجاد پروژه جدید؟',
      description:
        'پروژه فعلی حذف و یک پروژه پیش‌فرض تازه ساخته می‌شود. برای نگه‌داشتن کار فعلی ابتدا خروجی JSON بگیرید.',
      confirmLabel: 'ایجاد پروژه جدید',
      danger: true,
      action: () => {
        resetProject();
        setProjectsOpen(false);
      },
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
        inspectorOpen={inspectorOpen}
        onToggleInspector={() => setInspectorOpen((v) => !v)}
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

        {/* Tablet / Mobile Slide-over Drawer */}
        {panelOpen && (
          <div className="fixed inset-0 top-[68px] z-40 flex xl:hidden">
            <div
              className="fixed inset-0 top-[68px] bg-[#1e1c19]/30 backdrop-blur-[1px]"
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
        <ViewportHost mode={viewportMode} onModeChange={setViewportMode} />

        {/* Desktop Left-Side Dedicated Selected Object Inspector (RTL End edge).
            PLACEMENT FROZEN by PM decision (Task 020): the inspector stays in
            this left aside until the PM supplies their own placement design.
            Content lives in SelectedObjectPanel (store-only seam) so a future
            relocation is a layout-only change in this file — no store/engine
            logic is involved. Do not restructure without PM approval. */}
        {inspectorOpen && (
          <aside
            aria-label="پنل مشخصات شیء انتخاب‌شده"
            className="z-20 hidden w-[276px] shrink-0 flex-col border-r border-line bg-surface min-h-0 lg:flex"
          >
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-4 py-3.5">
              <div>
                <h2 className="text-sm font-bold text-inkWarm">مشخصات شیء</h2>
                <p className="mt-0.5 text-[11px] text-inkWarm-muted">موقعیت، چرخش، مقیاس و رنگ</p>
              </div>
              <IconButton label="بستن پنل مشخصات" size="sm" onClick={() => setInspectorOpen(false)}>
                <X className="h-4 w-4" />
              </IconButton>
            </div>
            <div className="scroll-thin min-h-0 flex-1 overflow-y-auto p-4">
              <SelectedObjectPanel />
            </div>
          </aside>
        )}
      </div>

      <StatusBar
        viewModel={viewModel}
        is3DConnected={engineConnected && viewportMode === 'scene3d'}
        updatedAt={project.updatedAt}
        justSaved={justSaved}
      />

      {/* Global Editor Modals */}
      <ProjectsModal
        open={projectsOpen}
        onClose={() => setProjectsOpen(false)}
        onRequestNewProject={requestNewProject}
      />
      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} />
      {confirm && (
        <ConfirmDialog
          open
          title={confirm.title}
          description={confirm.description}
          confirmLabel={confirm.confirmLabel}
          danger={confirm.danger}
          onConfirm={confirm.action}
          onClose={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
