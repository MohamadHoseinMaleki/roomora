import { useRef, useState } from 'react';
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
import type { RoomoraProject } from '@/store/types';
import { downloadText, faDate, faDigits } from '@/lib/utils';
import { ActionButton, Section } from '../ui';

export function ProjectPanel() {
  const project = useRoomoraStore((s) => s.project);
  const setName = useRoomoraStore((s) => s.setName);
  const loadProject = useRoomoraStore((s) => s.loadProject);
  const resetProject = useRoomoraStore((s) => s.resetProject);
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);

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
      const parsed = JSON.parse(text) as RoomoraProject;
      if (!parsed || typeof parsed !== 'object' || !parsed.dimensions || !Array.isArray(parsed.furniture)) {
        flash('این فایل یک پروژه معتبر رومورا نیست.');
        return;
      }
      loadProject(parsed);
      flash('پروژه با موفقیت بارگذاری شد.');
    } catch {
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
        <label className="mb-1.5 block text-xs font-medium text-slate-300" htmlFor="project-name">
          نام پروژه
        </label>
        <input
          id="project-name"
          type="text"
          value={project.name}
          onChange={(e) => setName(e.target.value)}
          className="mb-4 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-orange-400/60 focus:bg-white/[0.07]"
          placeholder="نام پروژه…"
        />
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="rounded-xl bg-white/[0.03] px-2 py-3">
            <div className="text-sm font-bold text-slate-100">{faDigits(project.furniture.length)}</div>
            <div className="mt-0.5 text-[10px] text-slate-400">جزء در صحنه</div>
          </div>
          <div className="rounded-xl bg-white/[0.03] px-2 py-3">
            <div className="text-sm font-bold text-slate-100">
              {faDigits(project.dimensions.width.toFixed(1))}×{faDigits(project.dimensions.depth.toFixed(1))}
            </div>
            <div className="mt-0.5 text-[10px] text-slate-400">ابعاد اتاق (متر)</div>
          </div>
        </div>
        <p className="mt-3 text-[11px] leading-5 text-slate-400">
          آخرین ذخیره: <span className="text-slate-200">{faDate(project.updatedAt)}</span>
        </p>
      </Section>

      <Section title="ذخیره و خروجی" icon={<Save size={16} />} hint="تغییرات به‌صورت خودکار در مرورگر ذخیره می‌شوند؛ با بستن صفحه هم از بین نمی‌روند.">
        <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 px-3 py-2.5 text-xs text-emerald-200">
          <Database size={16} className="shrink-0" />
          ذخیره خودکار فعال است (حافظه محلی مرورگر)
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <ActionButton variant="primary" onClick={handleExportImage}>
            <Camera size={15} /> خروجی تصویر
          </ActionButton>
          <ActionButton onClick={handleExportJSON}>
            <Download size={15} /> خروجی JSON
          </ActionButton>
          <ActionButton onClick={() => fileRef.current?.click()}>
            <FolderOpen size={15} /> ورود پروژه
          </ActionButton>
          <ActionButton onClick={handleReset} variant="danger">
            <Trash2 size={15} /> پروژه جدید
          </ActionButton>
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
          <p className="mt-3 rounded-xl bg-orange-500/15 px-3 py-2.5 text-xs leading-5 text-orange-100">
            {message}
          </p>
        )}
      </Section>

      <Section title="همگام‌سازی تیمی" icon={<FileJson size={16} />}>
        <p className="text-xs leading-6 text-slate-400">
          برای اشتراک پروژه با اعضای تیم، از «خروجی JSON» استفاده کنید و فایل را در اختیارشان بگذارید؛
          آن‌ها با «ورود پروژه» دقیقاً همان صحنه را باز می‌کنند. اتصال مستقیم GitHub و فضای ابری در
          نقشه راه بعدی قرار دارد و فعلاً در نسخه MVP فعال نیست.
        </p>
        <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-500">
          <RotateCcw size={13} />
          نسخه ۰٫۱٫۰ — MVP فارسی راست‌چین
        </div>
      </Section>
    </div>
  );
}
