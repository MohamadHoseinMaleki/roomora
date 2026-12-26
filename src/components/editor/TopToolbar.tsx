import {
  ArrowRight,
  Bath,
  Download,
  FolderOpen,
  LayoutGrid,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Redo2,
  RotateCcw,
  Save,
  Undo2,
} from 'lucide-react';
import { useRoomoraStore } from '../../store';
import { Badge, Button, IconButton } from '../ui';

export function TopToolbar() {
  const {
    projectName,
    setProjectName,
    setAppView,
    editorMode,
    setEditorMode,
    isPanelOpen,
    setPanelOpen,
    isInspectorOpen,
    setInspectorOpen,
    historyPast,
    historyFuture,
    undo,
    redo,
    isDirty,
    saveProject,
    setProjectsModalOpen,
    setExportModalOpen,
    openConfirm,
    resetCurrentRoom,
    savedProjects,
  } = useRoomoraStore();

  const handleReset = () => {
    openConfirm({
      title: 'بازنشانی طراحی فعلی؟',
      description:
        'ابعاد، متریال‌ها و چیدمان فعلی به تنظیمات پیش‌فرض الگوی انتخاب‌شده برمی‌گردد. می‌توانید پیش از این کار پروژه را ذخیره کنید.',
      confirmLabel: 'بازنشانی',
      tone: 'danger',
      onConfirm: resetCurrentRoom,
    });
  };

  return (
    <header className="h-14 shrink-0 border-b border-border bg-surface/95 backdrop-blur-sm px-3 sm:px-4 flex items-center justify-between gap-2 z-30">
      {/* Start (Right edge in RTL): Back, Brand, Project Name */}
      <div className="flex items-center gap-2 min-w-0">
        <IconButton
          label="بازگشت به صفحه اصلی"
          size="sm"
          onClick={() => setAppView('home')}
        >
          <ArrowRight className="h-4 w-4" />
        </IconButton>

        <div className="h-5 w-px bg-border hidden sm:block" />

        <div className="hidden md:flex items-center gap-2 shrink-0">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-white shadow-[var(--shadow-xs)]">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-9.5Z" />
            </svg>
          </div>
          <span className="text-sm font-bold text-ink tracking-tight">رومورا</span>
        </div>

        <div className="relative flex items-center min-w-0 max-w-[200px] sm:max-w-[260px]">
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            aria-label="نام پروژه"
            className="w-full truncate rounded-[var(--radius-sm)] border border-transparent bg-transparent px-2 py-1 text-xs sm:text-sm font-semibold text-ink hover:bg-surface-subtle hover:border-border focus:bg-surface focus:border-accent focus:outline-none transition-colors"
          />
        </div>

        {isDirty && (
          <span className="hidden lg:inline-flex">
            <Badge tone="warning">ذخیره‌نشده</Badge>
          </span>
        )}
      </div>

      {/* Center: Room / Bathroom quick mode switch */}
      <div className="hidden lg:flex items-center rounded-[var(--radius-md)] bg-surface-subtle border border-border/80 p-0.5">
        <button
          type="button"
          onClick={() => setEditorMode('room')}
          className={[
            'inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] px-3 py-1.5 text-xs font-medium transition-all',
            editorMode === 'room'
              ? 'bg-surface text-ink shadow-[var(--shadow-xs)]'
              : 'text-ink-secondary hover:text-ink',
          ].join(' ')}
        >
          <LayoutGrid className="h-3.5 w-3.5" />
          <span>طراحی اتاق</span>
        </button>
        <button
          type="button"
          onClick={() => setEditorMode('bathroom')}
          className={[
            'inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] px-3 py-1.5 text-xs font-medium transition-all',
            editorMode === 'bathroom'
              ? 'bg-surface text-ink shadow-[var(--shadow-xs)]'
              : 'text-ink-secondary hover:text-ink',
          ].join(' ')}
        >
          <Bath className="h-3.5 w-3.5" />
          <span>حمام و سرویس</span>
        </button>
      </div>

      {/* End (Left edge in RTL): Actions */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        <div className="hidden sm:flex items-center gap-0.5">
          <IconButton
            label="واگرد (Undo)"
            size="sm"
            disabled={historyPast.length === 0}
            onClick={undo}
          >
            <Undo2 className="h-4 w-4" />
          </IconButton>
          <IconButton
            label="انجام دوباره (Redo)"
            size="sm"
            disabled={historyFuture.length === 0}
            onClick={redo}
          >
            <Redo2 className="h-4 w-4" />
          </IconButton>
          <IconButton label="بازنشانی فضا" size="sm" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" />
          </IconButton>
        </div>

        <div className="h-5 w-px bg-border mx-0.5 hidden sm:block" />

        <Button
          variant="ghost"
          size="sm"
          iconStart={<FolderOpen className="h-3.5 w-3.5" />}
          onClick={() => setProjectsModalOpen(true)}
          className="hidden sm:inline-flex"
        >
          <span>پروژه‌ها</span>
          {savedProjects.length > 0 && (
            <span className="mr-1 rounded-full bg-surface-muted px-1.5 text-[10px] text-ink-secondary">
              {savedProjects.length}
            </span>
          )}
        </Button>

        <Button
          variant="outline"
          size="sm"
          iconStart={<Save className="h-3.5 w-3.5" />}
          onClick={() => saveProject()}
          className="hidden md:inline-flex"
        >
          ذخیره
        </Button>

        <IconButton
          label="ذخیره پروژه"
          size="sm"
          variant="subtle"
          onClick={() => saveProject()}
          className="md:hidden"
        >
          <Save className="h-4 w-4" />
        </IconButton>

        <Button
          variant="primary"
          size="sm"
          iconStart={<Download className="h-3.5 w-3.5" />}
          onClick={() => setExportModalOpen(true)}
        >
          <span className="hidden sm:inline">خروجی تصویر</span>
        </Button>

        <IconButton
          label={isInspectorOpen ? 'بستن پنل مشخصات شیء' : 'باز کردن پنل مشخصات شیء'}
          size="sm"
          active={isInspectorOpen}
          onClick={() => setInspectorOpen(!isInspectorOpen)}
          className="hidden lg:inline-flex"
        >
          {isInspectorOpen ? (
            <PanelLeftClose className="h-4 w-4" />
          ) : (
            <PanelLeftOpen className="h-4 w-4" />
          )}
        </IconButton>

        <IconButton
          label={isPanelOpen ? 'بستن پنل تنظیمات' : 'باز کردن پنل تنظیمات'}
          size="sm"
          active={isPanelOpen}
          onClick={() => setPanelOpen(!isPanelOpen)}
          className="xl:hidden"
        >
          {isPanelOpen ? (
            <PanelRightClose className="h-4 w-4" />
          ) : (
            <PanelRightOpen className="h-4 w-4" />
          )}
        </IconButton>
      </div>
    </header>
  );
}
