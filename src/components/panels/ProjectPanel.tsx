import { useRef, useState, useSyncExternalStore } from 'react';
import {
  Camera,
  Database,
  Download,
  FileJson,
  FolderOpen,
  Info,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import { useRoomoraStore } from '@/store/useRoomoraStore';
import { exportCanvasPNG } from '@/scene/canvasBridge';
import { createDefaultProject } from '@/store/defaults';
import { normalizeProject } from '@/store/validation';
import { getStorageStatus, subscribeStorageStatus } from '@/store/persistence/projectStorage';
import { reportError, safeJsonParse } from '@/lib/errors';
import { downloadText, faDate, faDigits } from '@/lib/utils';
import { AlertTriangle } from 'lucide-react';
import { Button, Section } from '../ui';

export function ProjectPanel() {
  const project = useRoomoraStore((s) => s.project);
  const setName = useRoomoraStore((s) => s.setName);
  const loadProject = useRoomoraStore((s) => s.loadProject);
  const resetProject = useRoomoraStore((s) => s.resetProject);
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);
  const storageStatus = useSyncExternalStore(subscribeStorageStatus, getStorageStatus, getStorageStatus);

  const flash = (msg: string) => {
    setMessage(msg);
    window.setTimeout(() => setMessage(null), 3200);
  };

  const handleExportImage = () => {
    const ok = exportCanvasPNG(`roomora-${Date.now()}.png`);
    flash(ok ? 'تصویر صحنه دانلود شد.' : 'صحنه سه‌بعدی هنوز آماده نیست؛ چند لحظه صبر کنید.');
  };

  const handleExportJSON = () => {
    downloadText(`roomora-${project.id}.json`, JSON.stringify(project, null, 2));
    flash('فایل پروژه (JSON) دانلود شد.');
  };

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = safeJsonParse<unknown>(text);
      if (!parsed.ok) {
        flash('خواندن فایل ممکن نشد؛ مطمئن شوید فایل JSON سالم است.');
        return;
      }
      const result = normalizeProject(parsed.value, createDefaultProject());
      if (!result.ok) {
        flash(result.errors.join(' '));
        return;
      }
      loadProject(result.project);
      flash(
        result.warnings.length > 0
          ? `پروژه بارگذاری شد، اما ${faDigits(result.warnings.length)} بخش نیازمند اصلاح بود و با مقدار مناسب جایگزین شد.`
          : 'پروژه با موفقیت بارگذاری شد.',
      );
    } catch (error) {
      reportError(error, 'project-import');
      flash('خواندن فایل ممکن نشد؛ مطمئن شوید فایل JSON سالم است.');
    }
  };

  const handleReset = () => {
    if (window.confirm('پروژه فعلی حذف و به حالت پیش‌فرض برگردد؟ ذخیره خودکار هم بازنویسی می‌شود.')) {
      resetProject();
      flash('پروژه جدید ایجاد شد.');
    }
  };

  return (
    <div className="space-y-4">
      <Section title="مشخصات پروژه" icon={<Info size={16} />}>
        <label className="mb-1.5 block text-xs font-medium text-inkWarm-secondary" htmlFor="project-name">
          نام پروژه
        </label>
        <input
          id="project-name"
          type="text"
          value={project.name}
          onChange={(e) => setName(e.target.value)}
          className="mb-4 w-full rounded-xl border border-line bg-surface-subtle px-3 py-2.5 text-sm text-inkWarm outline-none transition focus:border-accent/60 focus:bg-surface"
          placeholder="نام پروژه…"
        />
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="rounded-xl bg-surface px-2 py-3">
            <div className="text-sm font-bold text-inkWarm">{faDigits(project.furniture.length)}</div>
            <div className="mt-0.5 text-[10px] text-inkWarm-secondary">جزء در صحنه</div>
          </div>
          <div className="rounded-xl bg-surface px-2 py-3">
            <div className="text-sm font-bold text-inkWarm">
              {faDigits(project.dimensions.width.toFixed(1))}×{faDigits(project.dimensions.depth.toFixed(1))}
            </div>
            <div className="mt-0.5 text-[10px] text-inkWarm-secondary">ابعاد اتاق (متر)</div>
          </div>
        </div>
        <p className="mt-3 text-[11px] leading-5 text-inkWarm-secondary">
          آخرین ذخیره: <span className="text-inkWarm">{faDate(project.updatedAt)}</span>
        </p>
      </Section>

      <Section title="ذخیره و خروجی" icon={<Save size={16} />} hint="تغییرات به‌صورت خودکار در مرورگر ذخیره می‌شوند؛ با بستن صفحه هم از بین نمی‌روند.">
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
          <p className="mt-2 rounded-xl bg-danger-soft px-3 py-2.5 text-xs leading-5 text-danger">
            {storageStatus.lastError}
          </p>
        )}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button variant="primary" size="sm" fullWidth onClick={handleExportImage}>
            <Camera size={15} /> خروجی تصویر
          </Button>
          <Button variant="secondary" size="sm" fullWidth onClick={handleExportJSON}>
            <Download size={15} /> خروجی JSON
          </Button>
          <Button variant="secondary" size="sm" fullWidth onClick={() => fileRef.current?.click()}>
            <FolderOpen size={15} /> ورود پروژه
          </Button>
          <Button variant="danger" size="sm" fullWidth onClick={handleReset}>
            <Trash2 size={15} /> پروژه جدید
          </Button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleImport(f);
            e.target.value = '';
          }}
        />
        {message && (
          <p className="mt-3 rounded-xl bg-accent-soft px-3 py-2.5 text-xs leading-5 text-accent">
            {message}
          </p>
        )}
      </Section>

      <Section title="همگام‌سازی تیمی" icon={<FileJson size={16} />}>
        <p className="text-xs leading-6 text-inkWarm-secondary">
          برای اشتراک پروژه با اعضای تیم، از «خروجی JSON» استفاده کنید و فایل را در اختیارشان بگذارید؛
          آن‌ها با «ورود پروژه» دقیقاً همان صحنه را باز می‌کنند. اتصال مستقیم GitHub و فضای ابری در
          نقشه راه بعدی قرار دارد و فعلاً در نسخه MVP فعال نیست.
        </p>
        <div className="mt-3 flex items-center gap-2 text-[11px] text-inkWarm-secondary">
          <RotateCcw size={13} />
          نسخه ۰٫۱٫۰ — MVP فارسی راست‌چین
        </div>
      </Section>
    </div>
  );
}
