import { Camera, Focus, LayoutGrid } from 'lucide-react';
import { useRoomoraStore } from '@/store/useRoomoraStore';
import { canvasBridge, exportCanvasPNG } from '@/scene/canvasBridge';
import { faDate } from '@/lib/utils';

export function Header() {
  const name = useRoomoraStore((s) => s.project.name);
  const updatedAt = useRoomoraStore((s) => s.project.updatedAt);

  return (
    <header className="z-30 flex items-center justify-between gap-3 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-accent-hover text-white shadow-warm-sm">
          <LayoutGrid size={20} />
        </div>
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <h1 className="text-base font-extrabold leading-6 text-inkWarm">رومورا</h1>
            <span className="hidden text-[11px] text-inkWarm-secondary sm:inline">استودیو طراحی داخلی سه‌بعدی</span>
          </div>
          <p className="truncate text-[11px] leading-4 text-inkWarm-secondary">
            {name || 'پروژه بدون نام'} • آخرین ذخیره: {faDate(updatedAt)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => canvasBridge.resetView?.()}
          className="flex items-center gap-1.5 rounded-xl bg-surface-subtle px-3 py-2 text-xs font-medium text-inkWarm transition hover:bg-surface-muted"
          title="بازنشانی نمای دوربین"
        >
          <Focus size={15} />
          <span className="hidden sm:inline">بازنشانی دوربین</span>
        </button>
        <button
          type="button"
          onClick={() => exportCanvasPNG(`roomora-${Date.now()}.png`)}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-accent px-3.5 py-2 text-xs font-bold text-white shadow-warm-sm transition hover:bg-accent-hover"
          title="دانلود تصویر صحنه"
        >
          <Camera size={15} />
          خروجی تصویر
        </button>
      </div>
    </header>
  );
}
