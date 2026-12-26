import { useEffect, useState } from 'react';
import { Copy, FolderOpen, Save, Trash2 } from 'lucide-react';
import { useRoomoraStore } from '../../../store';
import { formatArea, formatDateFa, toPersianDigits } from '../../../utils/format';
import { Badge, Button, EmptyState, IconButton, Input, Modal } from '../../../components/ui';

export function ProjectsModal() {
  const {
    isProjectsModalOpen,
    setProjectsModalOpen,
    projectName,
    currentProjectId,
    savedProjects,
    saveProject,
    loadProject,
    duplicateSavedProject,
    deleteSavedProject,
    openConfirm,
  } = useRoomoraStore();

  const [draftName, setDraftName] = useState(projectName);

  useEffect(() => {
    if (isProjectsModalOpen) {
      setDraftName(projectName);
    }
  }, [isProjectsModalOpen, projectName]);

  const handleSave = () => {
    saveProject(draftName);
  };

  const handleDelete = (id: string, name: string) => {
    openConfirm({
      title: `حذف پروژه «${name}»؟`,
      description: 'این پروژه از حافظه مرورگر حذف می‌شود و قابل بازیابی نخواهد بود.',
      confirmLabel: 'حذف پروژه',
      tone: 'danger',
      onConfirm: () => deleteSavedProject(id),
    });
  };

  return (
    <Modal
      open={isProjectsModalOpen}
      onClose={() => setProjectsModalOpen(false)}
      title="مدیریت و بازیابی پروژه‌ها"
      description="طرح‌های ذخیره‌شده به‌صورت محلی در مرورگر شما نگهداری می‌شوند."
      size="lg"
    >
      <div className="space-y-6">
        {/* Save current */}
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface-subtle/60 p-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5">
            <Input
              label="ذخیره طرح فعلی با نام"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="مثلاً: پذیرایی آپارتمان نیاوران"
            />
            <Button
              variant="primary"
              iconStart={<Save className="h-4 w-4" />}
              onClick={handleSave}
              className="shrink-0"
            >
              ذخیره طرح
            </Button>
          </div>
        </div>

        {/* Saved list */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold text-ink">
              پروژه‌های ذخیره‌شده ({toPersianDigits(savedProjects.length)})
            </h3>
          </div>

          {savedProjects.length === 0 ? (
            <EmptyState
              icon={<FolderOpen className="h-5 w-5" />}
              title="هنوز پروژه‌ای ذخیره نشده است"
              description="طرح فعلی خود را از بخش بالا ذخیره کنید تا هر زمان بتوانید آن را بازیابی و ادامه دهید."
            />
          ) : (
            <div className="space-y-2.5">
              {savedProjects.map((proj) => {
                const isActive = proj.id === currentProjectId;
                return (
                  <div
                    key={proj.id}
                    className={[
                      'flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[var(--radius-lg)] border p-3.5 transition-all',
                      isActive
                        ? 'border-accent bg-accent-soft/40'
                        : 'border-border bg-surface hover:border-border-strong',
                    ].join(' ')}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-bold text-ink truncate">{proj.name}</h4>
                        {isActive && <Badge tone="accent">پروژه فعال</Badge>}
                        <Badge tone="neutral">
                          {proj.editorMode === 'bathroom' ? 'حمام و سرویس' : 'اتاق'}
                        </Badge>
                      </div>
                      <p className="mt-1 text-[11px] text-ink-secondary tabular-nums">
                        {formatArea(proj.dimensions.width, proj.dimensions.length)} ·{' '}
                        {toPersianDigits(proj.furniture.length)} وسیله · آخرین ویرایش:{' '}
                        {formatDateFa(proj.updatedAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        size="sm"
                        variant={isActive ? 'outline' : 'primary'}
                        onClick={() => loadProject(proj.id)}
                      >
                        باز کردن
                      </Button>
                      <IconButton
                        label="کپی پروژه"
                        size="sm"
                        onClick={() => duplicateSavedProject(proj.id)}
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </IconButton>
                      <IconButton
                        label="حذف پروژه"
                        size="sm"
                        variant="danger"
                        onClick={() => handleDelete(proj.id, proj.name)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </IconButton>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
