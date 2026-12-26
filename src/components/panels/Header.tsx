import { useState } from 'react';
import { Armchair, Camera, FolderPlus, RotateCcw } from 'lucide-react';
import { useRoomStore } from '../../store/useRoomStore';
import { exportSceneAsPNG } from '../../lib/exportBridge';

export function Header() {
  const projectName = useRoomStore((s) => s.projectName);
  const setProjectName = useRoomStore((s) => s.setProjectName);
  const saveProject = useRoomStore((s) => s.saveProject);
  const requestResetView = useRoomStore((s) => s.requestResetView);
  const clearItems = useRoomStore((s) => s.clearItems);
  const [savedFlash, setSavedFlash] = useState(false);
  const [exportError, setExportError] = useState(false);

  const handleSave = () => {
    saveProject();
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1800);
  };

  const handleExport = () => {
    const url = exportSceneAsPNG();
    if (!url) {
      setExportError(true);
      window.setTimeout(() => setExportError(false), 2600);
      return;
    }
    const link = document.createElement('a');
    link.href = url;
    link.download = `${projectName.trim() || 'roomora'}.png`;
    link.click();
  };

  const handleNewProject = () => {
    if (!window.confirm('همه مبلمان فعلی پاک شود و پروژه جدید خالی شروع شود؟')) return;
    clearItems();
    setProjectName('پروژه بدون نام');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-sand-300/70 bg-sand-50/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-panel">
            <Armchair className="h-6 w-6" />
          </span>
          <div className="leading-tight">
            <h1 className="text-xl font-bold text-stone-800">
              رومورا <span className="text-sm font-medium tracking-widest text-brand-600" dir="ltr">ROOMORA</span>
            </h1>
            <p className="text-xs text-stone-500">طراحی سه‌بعدی دکوراسیون به سبک ایرانی</p>
          </div>
        </div>

        <div className="mx-2 hidden h-8 w-px bg-sand-300 md:block" />

        <label className="flex min-w-0 flex-1 items-center gap-2 sm:flex-none">
          <span className="hidden text-xs text-stone-500 lg:inline">نام پروژه:</span>
          <input
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            className="w-44 rounded-xl border border-sand-300 bg-white px-3 py-2 text-sm font-medium text-stone-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
            placeholder="پروژه من"
          />
        </label>

        {savedFlash ? (
          <span className="animate-pulse rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
            در لیست پروژه‌ها ذخیره شد
          </span>
        ) : null}
        {exportError ? (
          <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-800">
            صحنه هنوز آماده خروجی نیست؛ یک لحظه دیگر تلاش کنید
          </span>
        ) : null}

        <div className="mr-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleNewProject}
            className="rounded-xl border border-sand-300 bg-white px-3 py-2 text-sm text-stone-600 transition hover:bg-sand-100"
          >
            پروژه خالی جدید
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-1.5 rounded-xl bg-stone-800 px-3.5 py-2 text-sm font-medium text-white shadow transition hover:bg-stone-700"
          >
            <FolderPlus className="h-4 w-4" />
            ذخیره پروژه
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-sm font-medium text-white shadow transition hover:bg-brand-500"
          >
            <Camera className="h-4 w-4" />
            خروجی تصویر
          </button>
          <button
            type="button"
            onClick={requestResetView}
            title="بازگرداندن نمای دوربین"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-sand-300 bg-white text-stone-600 transition hover:bg-sand-100"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
