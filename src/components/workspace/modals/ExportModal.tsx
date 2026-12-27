// ExportModal — image + project-file export for the workspace shell.
// Canonical counterpart of moh's ExportModal (Task 011), rewired in
// Task 019 (S5): PNG comes from the canonical 3D canvas bridge (honest
// availability via useEngineConnected), JSON is the canonical project
// file (same payload ProjectPanel exported; re-importable through the
// main normalizeProject validation path). Moh's design-sheet renderer
// does not exist in the canonical stack and is not faked.
//
// Task 026 (S6 Commit C): PNG capture is the REAL live 3D viewport —
// canvasBridge forces a fresh frame before capture and supports 1x/2x/3x
// resolution (aspect preserved, renderer restored afterwards). Success is
// only claimed after the capture promise resolves true; every failure
// path (no engine, capture error, non-PNG blob) shows an honest error.
import { useState } from 'react';
import { Camera, FileJson } from 'lucide-react';
import { useRoomoraStore } from '@/store/useRoomoraStore';
import { exportCanvasPNG, type PngExportScale } from '@/scene/canvasBridge';
import { useEngineConnected } from '@/integration/useEngineConnected';
import { Badge, Button, ErrorState, Modal, SuccessBanner } from '@/components/ui';
import { downloadText, faDigits } from '@/lib/utils';
import { useFlash } from './useFlash';

export interface ExportModalProps {
  open: boolean;
  onClose: () => void;
}

const SCALE_OPTIONS: { value: PngExportScale; label: string }[] = [
  { value: 1, label: 'اندازه نمایش' },
  { value: 2, label: `${faDigits(2)} برابر` },
  { value: 3, label: `${faDigits(3)} برابر` },
];

/** Filesystem-safe-ish project slug for download names (Persian kept). */
function projectSlug(name: string): string {
  const cleaned = name
    .trim()
    .split('')
    .filter((ch) => ch >= ' ' && !'/\\:*?"<>|'.includes(ch))
    .join('')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return cleaned || 'roomora';
}

export function ExportModal({ open, onClose }: ExportModalProps) {
  const project = useRoomoraStore((s) => s.project);
  const engineConnected = useEngineConnected();
  const { flash, showFlash } = useFlash();
  const [busy, setBusy] = useState(false);
  const [scale, setScale] = useState<PngExportScale>(1);

  const handleExportImage = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const suffix = scale > 1 ? `-x${scale}` : '';
      const filename = `${projectSlug(project.name)}-${Date.now()}${suffix}.png`;
      const ok = await exportCanvasPNG(filename, scale);
      if (ok) {
        showFlash('success', 'تصویر صحنه سه‌بعدی دانلود شد.');
      } else {
        showFlash(
          'error',
          'خروجی تصویر انجام نشد؛ مطمئن شوید نمای سه‌بعدی آماده است و دوباره تلاش کنید.',
        );
      }
    } catch {
      showFlash('error', 'خروجی تصویر انجام نشد؛ مطمئن شوید نمای سه‌بعدی آماده است و دوباره تلاش کنید.');
    } finally {
      setBusy(false);
    }
  };

  const handleExportJSON = () => {
    downloadText(`roomora-${project.id}.json`, JSON.stringify(project, null, 2));
    showFlash('success', 'فایل پروژه (JSON) دانلود شد.');
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="خروجی تصویر و فایل پروژه"
      description="تصویر از نمای سه‌بعدی زنده گرفته می‌شود؛ فایل JSON تمام تنظیمات فعلی پروژه است و با «ورود پروژه» دوباره بارگذاری می‌شود."
      size="md"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-inkWarm-muted">موتور خروجی تصویر</span>
          <Badge tone={engineConnected ? 'success' : 'warning'}>
            {engineConnected ? 'رندر WebGL آماده' : 'در انتظار نمای سه‌بعدی'}
          </Badge>
        </div>

        <div>
          <span className="mb-1.5 block text-xs text-inkWarm-muted">کیفیت خروجی</span>
          <div
            className="flex rounded-full border border-line bg-white p-1"
            role="group"
            aria-label="مقیاس وضوح خروجی PNG"
          >
            {SCALE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={scale === option.value}
                disabled={!engineConnected || busy}
                onClick={() => setScale(option.value)}
                className={`flex-1 rounded-full px-3 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
                  scale === option.value
                    ? 'bg-accent text-white'
                    : 'text-inkWarm-secondary hover:bg-surface-subtle'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-inkWarm-muted">
            کادر و نسبت تصویر صحنه ثابت می‌ماند؛ گزینه‌های بالاتر فقط وضوح تصویر را بیشتر می‌کنند.
          </p>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <Button
            variant="primary"
            size="md"
            fullWidth
            loading={busy}
            disabled={!engineConnected || busy}
            iconStart={<Camera size={16} />}
            onClick={handleExportImage}
          >
            خروجی تصویر (PNG)
          </Button>
          <Button
            variant="secondary"
            size="md"
            fullWidth
            iconStart={<FileJson size={16} />}
            onClick={handleExportJSON}
          >
            فایل پروژه (JSON)
          </Button>
        </div>

        {!engineConnected && (
          <p className="text-[11px] leading-relaxed text-inkWarm-muted">
            خروجی تصویر فقط از نمای سه‌بعدی در دسترس است. در نمای شماتیک، موتور WebGL
            بارگذاری نشده است؛ از سوییچ بالای نما به «سه‌بعدی زنده» برگردید.
          </p>
        )}

        {flash?.kind === 'success' && <SuccessBanner title={flash.text} />}
        {flash?.kind === 'error' && <ErrorState description={flash.text} compact />}
      </div>
    </Modal>
  );
}
