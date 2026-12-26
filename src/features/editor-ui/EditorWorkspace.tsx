import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { EditorIntegrationProps, EditorTabId } from '../../contracts';
import { useRoomoraStore } from '../../store';
import { IconButton } from '../../components/ui';
import { SidePanelNav, StatusBar, TopToolbar, ViewportHost } from '../../components/editor';
import {
  BathroomPanel,
  CurtainPanel,
  FurniturePanel,
  LightingPanel,
  MaterialPanel,
  RoomPanel,
  SelectedObjectPanel,
} from './panels';
import { ExportModal, ProjectsModal } from './modals';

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

export function EditorWorkspace({
  roomSceneComponent,
  exportViewportHandler,
  isSceneLoading,
  sceneError,
}: EditorIntegrationProps) {
  const {
    activeTab,
    setActiveTab,
    isPanelOpen,
    setPanelOpen,
    isInspectorOpen,
    setInspectorOpen,
    selectedFurnitureId,
    nudgeFurniture,
    rotateFurniture,
    removeFurniture,
    furniture,
    saveProject,
    undo,
    redo,
  } = useRoomoraStore();

  // Helpful keyboard shortcuts inside the editor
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
        saveProject();
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
        return;
      }

      if (isEditable || !selectedFurnitureId) return;

      const selected = furniture.find((item) => item.instanceId === selectedFurnitureId);
      if (!selected) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        nudgeFurniture(selected.instanceId, 0.15, 0);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        nudgeFurniture(selected.instanceId, -0.15, 0);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        nudgeFurniture(selected.instanceId, 0, -0.15);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        nudgeFurniture(selected.instanceId, 0, 0.15);
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        rotateFurniture(selected.instanceId, selected.rotation + 45);
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        removeFurniture(selected.instanceId);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [furniture, nudgeFurniture, redo, removeFurniture, rotateFurniture, saveProject, selectedFurnitureId, undo]);

  const renderPanelContent = () => {
    switch (activeTab) {
      case 'room':
        return <RoomPanel />;
      case 'materials':
        return <MaterialPanel />;
      case 'curtains':
        return <CurtainPanel />;
      case 'furniture':
        return <FurniturePanel />;
      case 'lighting':
        return <LightingPanel />;
      case 'bathroom':
        return <BathroomPanel />;
    }
  };

  const meta = TAB_META[activeTab];

  return (
    <div className="h-screen w-full flex flex-col overflow-hidden bg-canvas">
      <TopToolbar />

      {/* Main Editor Body — RTL: Start edge (Right) holds Navigation Rail & Configuration Panel */}
      <div className="relative flex-1 min-h-0 flex overflow-hidden">
        {/* Desktop Persistent Side Rail + Panel */}
        <div className="hidden xl:flex shrink-0 min-h-0 shadow-[var(--shadow-panel)] z-20">
          <SidePanelNav activeTab={activeTab} onSelect={setActiveTab} />
          <aside
            aria-label="پنل تنظیمات طراحی"
            className="w-[348px] shrink-0 border-l border-border bg-surface flex flex-col min-h-0"
          >
            <div className="px-4 py-3.5 border-b border-border shrink-0">
              <h2 className="text-sm font-bold text-ink">{meta.title}</h2>
              <p className="mt-0.5 text-[11px] text-ink-muted">{meta.subtitle}</p>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
              {renderPanelContent()}
            </div>
          </aside>
        </div>

        {/* Tablet / Mobile Slide-over Drawer */}
        {isPanelOpen && (
          <div className="xl:hidden fixed inset-0 top-14 z-40 flex">
            <div
              className="fixed inset-0 top-14 bg-[#1e1c19]/30 backdrop-blur-[1px]"
              onClick={() => setPanelOpen(false)}
            />
            <aside
              aria-label="پنل تنظیمات طراحی"
              className="relative z-10 w-[min(360px,92vw)] h-full bg-surface border-l border-border shadow-[var(--shadow-lg)] flex flex-col animate-drawer-in"
            >
              <SidePanelNav
                activeTab={activeTab}
                onSelect={setActiveTab}
                orientation="horizontal"
              />
              <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-border shrink-0">
                <div>
                  <h2 className="text-sm font-bold text-ink">{meta.title}</h2>
                  <p className="text-[10px] text-ink-muted">{meta.subtitle}</p>
                </div>
                <IconButton
                  label="بستن پنل"
                  size="sm"
                  onClick={() => setPanelOpen(false)}
                >
                  <X className="h-4 w-4" />
                </IconButton>
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
                {renderPanelContent()}
              </div>
            </aside>
          </div>
        )}

        {/* Expansive Center Viewport Integration Area */}
        <ViewportHost
          roomSceneComponent={roomSceneComponent}
          isSceneLoading={isSceneLoading}
          sceneError={sceneError}
        />

        {/* Desktop Left-Side Dedicated Selected Object Inspector (RTL End edge) */}
        {isInspectorOpen && (
          <aside
            aria-label="پنل مشخصات شیء انتخاب‌شده"
            className="hidden lg:flex w-[276px] shrink-0 border-r border-border bg-surface flex-col min-h-0 z-20"
          >
            <div className="flex items-center justify-between gap-2 px-4 py-3.5 border-b border-border shrink-0">
              <div>
                <h2 className="text-sm font-bold text-ink">مشخصات شیء</h2>
                <p className="mt-0.5 text-[11px] text-ink-muted">
                  موقعیت، چرخش، مقیاس و رنگ
                </p>
              </div>
              <IconButton
                label="بستن پنل مشخصات"
                size="sm"
                onClick={() => setInspectorOpen(false)}
              >
                <X className="h-4 w-4" />
              </IconButton>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
              <SelectedObjectPanel />
            </div>
          </aside>
        )}
      </div>

      <StatusBar is3DConnected={Boolean(roomSceneComponent)} />

      {/* Global Editor Modals */}
      <ProjectsModal />
      <ExportModal exportViewportHandler={exportViewportHandler} />
    </div>
  );
}
