// ProjectsModal — project library management for the workspace shell.
//
// Task 025 (S6 Commit B): fully wired to the canonical v2 project library
// (src/store/persistence/projectLibrary, Commit A) through the store's
// additive library actions — create / open (switch) / duplicate / rename /
// delete projects, with the active project always mirrored in the store.
// Switching or creating NEVER deletes the previous project (it stays saved
// in the library); deletion requires explicit confirmation and the last
// project can never be deleted. Autosave/storage status and errors stay
// visible here (honest StorageStatus surface). JSON export/import are the
// pre-existing S5 paths retained as-is; import now registers as a NEW
// library entry (fresh id on collision) instead of replacing anything.
import { useReducer, useRef, useState, useSyncExternalStore } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Database,
  FileJson,
  FolderOpen,
  Pencil,
  Save,
  SquarePlus,
  Trash2,
  X,
} from 'lucide-react';
import { useRoomoraStore } from '@/store/useRoomoraStore';
import { createDefaultProject } from '@/store/defaults';
import { normalizeProject } from '@/store/validation';
import {
  getStorageStatus,
  subscribeStorageStatus,
} from '@/store/persistence/projectStorage';
import {
  getProjectSummaries,
  hasExternalLibraryConflict,
  saveActiveProject,
  type ProjectSummary,
} from '@/store/persistence/projectLibrary';
import { reportError, safeJsonParse } from '@/lib/errors';
import { Badge, Button, ErrorState, IconButton, Modal, SuccessBanner } from '@/components/ui';
import { downloadText, faDate, faDigits, faNum, uid } from '@/lib/utils';
import { ConfirmDialog } from './ConfirmDialog';
import { useFlash } from './useFlash';

export interface ProjectsModalProps {
  open: boolean;
  onClose: () => void;
}

export function ProjectsModal({ open, onClose }: ProjectsModalProps) {
  const project = useRoomoraStore((s) => s.project);
  const loadProject = useRoomoraStore((s) => s.loadProject);
  const createProject = useRoomoraStore((s) => s.createProject);
  const openProject = useRoomoraStore((s) => s.openProject);
  const duplicateProject = useRoomoraStore((s) => s.duplicateProject);
  const deleteProject = useRoomoraStore((s) => s.deleteProject);
  const renameProject = useRoomoraStore((s) => s.renameProject);
  const storageStatus = useSyncExternalStore(subscribeStorageStatus, getStorageStatus, getStorageStatus);
  const fileRef = useRef<HTMLInputElement>(null);
  const { flash, showFlash } = useFlash();
  // Library summaries are derived from the persistence module; bump after
  // operations that don't change the store's active project (duplicate,
  // inactive rename/delete) so the list re-reads them.
  const [, bump] = useReducer((x: number) => x + 1, 0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [pendingDelete, setPendingDelete] = useState<ProjectSummary | null>(null);

  const summaries = getProjectSummaries();
  const isOnlyProject = summaries.length <= 1;
  // TASK037 (A): cross-tab conflict (TASK033) — re-read on every render;
  // storage-status notifications re-render this modal, so the banner below
  // appears as soon as another tab writes.
  const externalConflict = hasExternalLibraryConflict();

  const handleSaveNow = () => {
    const ok = saveActiveProject(project);
    showFlash(
      ok ? 'success' : 'error',
      ok ? 'پروژه در حافظه محلی مرورگر ذخیره شد.' : 'ذخیره انجام نشد؛ پیام خطا در بالا نمایش داده شده است.',
    );
  };

  const handleExportJSON = () => {
    downloadText(`roomora-${project.id}.json`, JSON.stringify(project, null, 2));
    showFlash('success', 'فایل پروژه (JSON) دانلود شد.');
  };

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = safeJsonParse<unknown>(text);
      if (!parsed.ok) {
        showFlash('error', 'خواندن فایل ممکن نشد؛ مطمئن شوید فایل JSON سالم است.');
        return;
      }
      const result = normalizeProject(parsed.value, createDefaultProject());
      if (!result.ok) {
        showFlash('error', result.errors.join(' '));
        return;
      }
      // Import-as-new (never replaces an existing project): a colliding id
      // gets a fresh one; the imported project is registered in the library
      // and becomes active, previous projects stay untouched.
      const collides = getProjectSummaries().some((s) => s.id === result.project.id);
      const imported = collides ? { ...result.project, id: uid() } : result.project;
      loadProject(imported);
      const saved = saveActiveProject(useRoomoraStore.getState().project);
      bump();
      if (!saved) {
        showFlash('error', 'پروژه وارد شد اما ذخیره آن انجام نشد؛ پیام خطای ذخیره‌سازی را بررسی کنید.');
        return;
      }
      showFlash(
        'success',
        result.warnings.length > 0
          ? `پروژه وارد شد، اما ${faDigits(result.warnings.length)} بخش نیازمند اصلاح بود و با مقدار مناسب جایگزین شد.`
          : 'پروژه با موفقیت وارد شد و به کتابخانه پروژه‌ها اضافه شد.',
      );
    } catch (error) {
      reportError(error, 'projects-modal-import');
      showFlash('error', 'خواندن فایل ممکن نشد؛ مطمئن شوید فایل JSON سالم است.');
    }
  };

  // TASK037 (A): honor the real persistence result (TASK033 booleans) —
  // on failure the modal STAYS OPEN with the storage error visible instead
  // of closing as if the switch/create had succeeded.
  const handleCreate = () => {
    if (!createProject()) {
      showFlash('error', 'ساخت پروژه انجام نشد؛ پیام خطای ذخیره‌سازی را بررسی کنید.');
      return;
    }
    onClose();
  };

  const handleOpen = (id: string) => {
    if (!openProject(id)) {
      showFlash('error', 'باز کردن پروژه انجام نشد؛ پیام خطای ذخیره‌سازی را بررسی کنید.');
      return;
    }
    onClose();
  };

  const handleDuplicate = (summary: ProjectSummary) => {
    const ok = duplicateProject(summary.id);
    bump();
    showFlash(
      ok ? 'success' : 'error',
      ok ? `کپی از «${summary.name}» ساخته شد.` : 'کپی پروژه انجام نشد؛ پیام خطای ذخیره‌سازی را بررسی کنید.',
    );
  };

  const startRename = (summary: ProjectSummary) => {
    setEditingId(summary.id);
    setEditingName(summary.name);
  };

  const commitRename = (id: string) => {
    if (!renameProject(id, editingName)) {
      showFlash('error', 'تغییر نام انجام نشد؛ نام نمی‌تواند خالی باشد یا ذخیره ناموفق بود.');
      return;
    }
    setEditingId(null);
    bump();
  };

  const handleDeleteConfirm = () => {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setPendingDelete(null);
    const removed = deleteProject(target.id);
    bump();
    showFlash(
      removed ? 'success' : 'error',
      removed
        ? `پروژه «${target.name}» حذف شد.`
        : 'حذف انجام نشد؛ آخرین پروژه قابل حذف نیست یا ذخیره ناموفق بود.',
    );
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title="مدیریت پروژه"
        description="پروژه‌ها با ذخیره خودکار در حافظه محلی مرورگر نگه داشته می‌شوند؛ ساخت یا جابه‌جایی بین پروژه‌ها، پروژه قبلی را حذف نمی‌کند."
        size="md"
      >
        <div className="space-y-4">
          {/* Cross-tab conflict (TASK037 A): persistent, non-dismissible
              while active — saves are refused until reload re-reads the
              newer library written by the other tab. */}
          {externalConflict && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-danger-soft px-3 py-2.5 text-xs leading-5 text-danger">
              <span className="flex min-w-0 items-center gap-2">
                <AlertTriangle size={16} className="shrink-0" />
                پروژه‌ها در تب دیگری تغییر کرده‌اند؛ ذخیره روی نسخه قدیمی متوقف شده است. برای ادامه با آخرین داده‌ها، صفحه را تازه‌سازی کنید.
              </span>
              <Button variant="primary" size="sm" onClick={() => window.location.reload()}>
                بارگذاری مجدد
              </Button>
            </div>
          )}
          {/* Autosave status (canonical persistence) */}
          {storageStatus.persistent ? (
            <div className="flex items-center gap-2 rounded-xl bg-success-soft px-3 py-2.5 text-xs text-success">
              <Database size={16} className="shrink-0" />
              ذخیره خودکار فعال است (حافظه محلی مرورگر)
              {storageStatus.lastSavedAt && (
                <span className="text-success/70">• آخرین ذخیره: {faDate(storageStatus.lastSavedAt)}</span>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-xl bg-warning-soft px-3 py-2.5 text-xs text-warning">
              <AlertTriangle size={16} className="shrink-0" />
              حافظه مرورگر در دسترس نیست؛ تغییرات فقط در این نشست نگه داشته می‌شوند (برای ماندگاری، خروجی JSON بگیرید).
            </div>
          )}
          {storageStatus.lastError && (
            <p className="rounded-xl bg-danger-soft px-3 py-2.5 text-xs leading-5 text-danger">
              {storageStatus.lastError}
            </p>
          )}

          {/* Project library */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-bold text-inkWarm">پروژه‌ها</h3>
              <Badge tone="neutral">{faDigits(summaries.length)} پروژه</Badge>
            </div>
            <div className="max-h-[42vh] space-y-2 overflow-y-auto pe-0.5">
              {summaries.map((summary) => (
                <div
                  key={summary.id}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 ${
                    summary.isActive
                      ? 'border-accent-border bg-accent-soft/60'
                      : 'border-line bg-white'
                  }`}
                >
                  {editingId === summary.id ? (
                    <>
                      <input
                        value={editingName}
                        autoFocus
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            e.stopPropagation();
                            commitRename(summary.id);
                          }
                          if (e.key === 'Escape') {
                            e.preventDefault();
                            e.stopPropagation();
                            setEditingId(null);
                          }
                        }}
                        aria-label="نام جدید پروژه"
                        className="min-w-0 flex-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-sm text-inkWarm outline-none focus:border-accent focus:ring-2 focus:ring-accent-soft"
                      />
                      <IconButton label="ثبت تغییر نام" size="md" variant="accent" onClick={() => commitRename(summary.id)}>
                        <Check size={16} />
                      </IconButton>
                      <IconButton label="انصراف از تغییر نام" size="md" onClick={() => setEditingId(null)}>
                        <X size={16} />
                      </IconButton>
                    </>
                  ) : (
                    <>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-bold text-inkWarm">
                            {summary.name || 'پروژه بدون نام'}
                          </p>
                          {summary.isActive && <Badge tone="accent">پروژه فعال</Badge>}
                        </div>
                        <p className="mt-0.5 text-[11px] text-inkWarm-secondary">
                          ابعاد {faNum(summary.width, 1)}×{faNum(summary.depth, 1)} متر
                          {' • '}
                          {faDigits(summary.furnitureCount)} جزء در صحنه
                          {' • '}
                          ویرایش {faDate(summary.updatedAt)}
                        </p>
                      </div>
                      {!summary.isActive && (
                        <Button variant="primary" size="sm" onClick={() => handleOpen(summary.id)}>
                          باز کردن
                        </Button>
                      )}
                      <IconButton label="تغییر نام پروژه" size="md" onClick={() => startRename(summary)}>
                        <Pencil size={15} />
                      </IconButton>
                      <IconButton label="کپی گرفتن از پروژه" size="md" onClick={() => handleDuplicate(summary)}>
                        <Copy size={15} />
                      </IconButton>
                      <IconButton
                        label={isOnlyProject ? 'پروژه آخر قابل حذف نیست' : 'حذف پروژه'}
                        size="md"
                        variant="danger"
                        disabled={isOnlyProject}
                        onClick={() => setPendingDelete(summary)}
                      >
                        <Trash2 size={15} />
                      </IconButton>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-2">
            <Button variant="primary" size="sm" fullWidth iconStart={<SquarePlus size={15} />} onClick={handleCreate}>
              پروژه جدید
            </Button>
            <Button variant="secondary" size="sm" fullWidth iconStart={<Save size={15} />} onClick={handleSaveNow}>
              ذخیره فوری
            </Button>
            <Button variant="secondary" size="sm" fullWidth iconStart={<FileJson size={15} />} onClick={handleExportJSON}>
              خروجی JSON
            </Button>
            <Button variant="secondary" size="sm" fullWidth iconStart={<FolderOpen size={15} />} onClick={() => fileRef.current?.click()}>
              ورود پروژه
            </Button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            aria-label="انتخاب فایل پروژه JSON"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleImport(f);
              e.target.value = '';
            }}
          />

          {flash?.kind === 'success' && <SuccessBanner title={flash.text} />}
          {flash?.kind === 'error' && <ErrorState description={flash.text} compact />}
        </div>
      </Modal>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="حذف پروژه؟"
        description={
          pendingDelete
            ? pendingDelete.isActive
              ? `پروژه «${pendingDelete.name}» (${faDigits(pendingDelete.furnitureCount)} جزء) حذف می‌شود و پروژه دیگری به‌جای آن فعال خواهد شد. این عمل قابل بازگشت نیست.`
              : `پروژه «${pendingDelete.name}» (${faDigits(pendingDelete.furnitureCount)} جزء) برای همیشه حذف می‌شود. این عمل قابل بازگشت نیست.`
            : ''
        }
        confirmLabel="حذف پروژه"
        danger
        onConfirm={handleDeleteConfirm}
        onClose={() => setPendingDelete(null)}
      />
    </>
  );
}
