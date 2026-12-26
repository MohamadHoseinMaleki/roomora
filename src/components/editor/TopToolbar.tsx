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
import { toPersianDigits } from '../../utils/format';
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
        'ابعاد، متریال‌ها، پرده و چیدمان فعلی به تنظیمات پیش‌فرض الگوی انتخاب‌شده برمی‌گردد. می‌توانید پیش از این کار پروژه را ذخیره کنید.',
      confirmLabel: 'بازنشانی',
      tone: 'danger',
      onConfirm: resetCurrentRoom,
    });
  };

  return (
    <header className="h-14 shrink-0 border-b border-border bg-surface/95 backdrop-blur-sm px-2.5 sm:px-4 flex items-center justify-between gap-2 z-30">
      {/* Start (Right edge in RTL): Back, Brand, Project Name */}
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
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

        <div className="relative flex items-center min-w-0 max-w-[140px] sm:max-w-[210px] md:max-w-[250px]">
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            aria-label="نام پروژه"
            className="w-full truncate rounded-[var(--radius-sm)] border border-transparent bg-transparent px-2 py-1 text-xs sm:text-sm font-semibold text-ink hover:bg-surface-subtle hover:border-border focus:bg-surface focus:border-accent focus:outline-none transition-colors"
          />
        </div>

        <span className="hidden lg:inline-flex shrink-0">
          <Badge tone={isDirty ? 'warning' : 'success'}>
            {isDirty ? 'ذخیره‌نشده' : 'ذخیره‌شده'}
          </Badge>
        </span>
      </div>

      {/* Center: Room / Bathroom quick mode switch */}
      <div className="hidden lg:flex items-center rounded-[var(--radius-md)] bg-surface-subtle border border-border/80 p-0.5 shrink-0">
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
        {/* Undo / Redo (always reachable, reset hidden on ultra-small screens) */}
        <div className="flex items-center gap-0.5">
          <IconButton
            label={
              historyPast.length > 0
                ? `واگرد (${toPersianDigits(historyPast.length)} مرحله)`
                : 'واگرد'
            }
            size="sm"
            disabled={historyPast.length === 0}
            onClick={undo}
          >
            <Undo2 className="h-4 w-4" />
          </IconButton>
          <IconButton
            label={
              historyFuture.length > 0
                ? `انجام دوباره (${toPersianDigits(historyFuture.length)} مرحله)`
                : 'انجام دوباره'
            }
            size="sm"
            disabled={historyFuture.length === 0}
            onClick={redo}
          >
            <Redo2 className="h-4 w-4" />
          </IconButton>
          <span className="hidden sm:inline-flex">
            <IconButton label="بازنشانی فضا" size="sm" onClick={handleReset}>
              <RotateCcw className="h-3.5 w-3.5" />
            </IconButton>
          </span>
        </div>

        <div className="h-5 w-px bg-border mx-0.5 hidden sm:block" />

        {/* Projects */}
        <span className="hidden md:inline-flex">
          <Button
            variant="ghost"
            size="sm"
            iconStart={<FolderOpen className="h-3.5 w-3.5" />}
            onClick={() => setProjectsModalOpen(true)}
          >
            <span>پروژه‌ها</span>
            {savedProjects.length > 0 && (
              <span className="mr-1 rounded-full bg-surface-muted px-1.5 text-[10px] text-ink-secondary tabular-nums">
                {toPersianDigits(savedProjects.length)}
              </span>
            )}
          </Button>
        </span>
        <span className="inline-flex md:hidden">
          <IconButton
            label="مدیریت پروژه‌ها"
            size="sm"
            onClick={() => setProjectsModalOpen(true)}
          >
            <FolderOpen className="h-4 w-4" />
          </IconButton>
        </span>

        {/* Save */}
        <span className="hidden md:inline-flex">
          <Button
            variant="outline"
            size="sm"
            iconStart={<Save className="h-3.5 w-3.5" />}
            onClick={() => saveProject()}
          >
            ذخیره
          </Button>
        </span>
        <span className="inline-flex md:hidden">
          <IconButton
            label="ذخیره پروژه"
            size="sm"
            variant="subtle"
            onClick={() => saveProject()}
          >
            <Save className="h-4 w-4" />
          </IconButton>
        </span>

        {/* Export */}
        <Button
          variant="primary"
          size="sm"
          iconStart={<Download className="h-3.5 w-3.5" />}
          onClick={() => setExportModalOpen(true)}
          aria-label="خروجی تصویر"
        >
          <span className="hidden sm:inline">خروجی تصویر</span>
        </Button>

        {/* Inspector toggle (desktop lg+ only) */}
        <span className="hidden lg:inline-flex">
          <IconButton
            label={isInspectorOpen ? 'بستن پنل مشخصات شیء' : 'باز کردن پنل مشخصات شیء'}
            size="sm"
            active={isInspectorOpen}
            onClick={() => setInspectorOpen(!isInspectorOpen)}
          >
            {isInspectorOpen ? (
              <PanelLeftClose className="h-4 w-4" />
            ) : (
              <PanelLeftOpen className="h-4 w-4" />
            )}
          </IconButton>
        </span>

        {/* Right config drawer toggle (below xl only) */}
        <span className="inline-flex xl:hidden">
          <IconButton
            label={isPanelOpen ? 'بستن پنل تنظیمات' : 'باز کردن پنل تنظیمات'}
            size="sm"
            active={isPanelOpen}
            onClick={() => setPanelOpen(!isPanelOpen)}
          >
            {isPanelOpen ? (
              <PanelRightClose className="h-4 w-4" />
            ) : (
              <PanelRightOpen className="h-4 w-4" />
            )}
          </IconButton>
        </span>
      </div>
    </header>
  );
}
