// ProjectsModal — project management for the workspace shell.
// Canonical counterpart of moh's ProjectsModal (Task 011), rewired in
// Task 019 (S5) to the canonical single-project autosave model:
//   - save now        -> saveActiveProject (S6 v2 library, Task 024)
//   - export JSON     -> canonical project file
//   - import project  -> main validation path (normalizeProject)
//   - new project     -> workspace ConfirmDialog -> resetProject
// Multi-project listing (moh's savedProjects + its own storage key) is
// explicitly out of S5 scope — persistence/multi-project belongs to S6 —
// so this modal honestly presents the one active canonical project.
import { useRef, useSyncExternalStore } from 'react';
import { AlertTriangle, Database, FileJson, FolderOpen, Save, SquarePlus } from 'lucide-react';
import { useRoomoraStore } from '@/store/useRoomoraStore';
import { createDefaultProject } from '@/store/defaults';
import { normalizeProject } from '@/store/validation';
import {
  getStorageStatus,
  subscribeStorageStatus,
} from '@/store/persistence/projectStorage';
import { saveActiveProject } from '@/store/persistence/projectLibrary';
import { reportError, safeJsonParse } from '@/lib/errors';
import { Badge, Button, ErrorState, Modal, SuccessBanner } from '@/components/ui';
import { downloadText, faDate, faDigits, faNum } from '@/lib/utils';
import { useFlash } from './useFlash';

export interface ProjectsModalProps {
  open: boolean;
  onClose: () => void;
  /** Ask the workspace to confirm creating a new project (destructive). */
  onRequestNewProject: () => void;
}

export function ProjectsModal({ open, onClose, onRequestNewProject }: ProjectsModalProps) {
  const project = useRoomoraStore((s) => s.project);
  const loadProject = useRoomoraStore((s) => s.loadProject);
  const storageStatus = useSyncExternalStore(subscribeStorageStatus, getStorageStatus, getStorageStatus);
  const fileRef = useRef<HTMLInputElement>(null);
  const { flash, showFlash } = useFlash();

  const handleSaveNow = () => {
    const ok = saveActiveProject(project);
    showFlash(
      ok ? 'success' : 'error',
      ok ? 'پروژه در حافظه محلی مرورگر ذخیره شد.' : 'ذخیره انجام نشد؛ حافظه مرورگر در دسترس نیست.',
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
      loadProject(result.project);
      showFlash(
        'success',
        result.warnings.length > 0
          ? `پروژه بارگذاری شد، اما ${faDigits(result.warnings.length)} بخش نیازمند اصلاح بود و با مقدار مناسب جایگزین شد.`
          : 'پروژه با موفقیت بارگذاری شد.',
      );
    } catch (error) {
      reportError(error, 'projects-modal-import');
      showFlash('error', 'خواندن فایل ممکن نشد؛ مطمئن شوید فایل JSON سالم است.');
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="مدیریت پروژه"
      description="پروژه فعال فعلی با ذخیره خودکار در مرورگر نگه داشته می‌شود. مدیریت چند پروژه در به‌روزرسانی بعدی اضافه می‌شود."
      size="md"
    >
      <div className="space-y-4">
        {/* Active project summary */}
        <div className="rounded-xl border border-line bg-surface-subtle/60 p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-inkWarm">{project.name || 'پروژه بدون نام'}</p>
              <p className="mt-0.5 text-[11px] text-inkWarm-secondary">
                ابعاد {faNum(project.dimensions.width, 1)}×{faNum(project.dimensions.depth, 1)} متر
                {' • '}
                {faDigits(project.furniture.length)} جزء در صحنه
              </p>
            </div>
            <Badge tone="accent">پروژه فعال</Badge>
          </div>
          <p className="mt-2 text-[11px] text-inkWarm-muted">آخرین ذخیره: {faDate(project.updatedAt)}</p>
        </div>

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

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2">
          <Button variant="primary" size="sm" fullWidth iconStart={<Save size={15} />} onClick={handleSaveNow}>
            ذخیره فوری
          </Button>
          <Button variant="secondary" size="sm" fullWidth iconStart={<FileJson size={15} />} onClick={handleExportJSON}>
            خروجی JSON
          </Button>
          <Button variant="secondary" size="sm" fullWidth iconStart={<FolderOpen size={15} />} onClick={() => fileRef.current?.click()}>
            ورود پروژه
          </Button>
          <Button variant="danger" size="sm" fullWidth iconStart={<SquarePlus size={15} />} onClick={onRequestNewProject}>
            پروژه جدید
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
  );
}
