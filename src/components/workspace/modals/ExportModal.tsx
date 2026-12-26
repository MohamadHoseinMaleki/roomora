// ExportModal — image + project-file export for the workspace shell.
// Canonical counterpart of moh's ExportModal (Task 011), rewired in
// Task 019 (S5): PNG comes from the canonical 3D canvas bridge (honest
// availability via useEngineConnected), JSON is the canonical project
// file (same payload ProjectPanel exported; re-importable through the
// main normalizeProject validation path). Moh's design-sheet renderer
// does not exist in the canonical stack and is not faked.
import { useState } from 'react';
import { Camera, FileJson } from 'lucide-react';
import { useRoomoraStore } from '@/store/useRoomoraStore';
import { exportCanvasPNG } from '@/scene/canvasBridge';
import { useEngineConnected } from '@/integration/useEngineConnected';
import { Badge, Button, ErrorState, Modal, SuccessBanner } from '@/components/ui';
import { downloadText } from '@/lib/utils';
import { useFlash } from './useFlash';

export interface ExportModalProps {
  open: boolean;
  onClose: () => void;
}

export function ExportModal({ open, onClose }: ExportModalProps) {
  const project = useRoomoraStore((s) => s.project);
  const engineConnected = useEngineConnected();
  const { flash, showFlash } = useFlash();
  const [busy, setBusy] = useState(false);

  const handleExportImage = () => {
    setBusy(true);
    const ok = exportCanvasPNG(`roomora-${Date.now()}.png`);
    setBusy(false);
    if (ok) {
      showFlash('success', 'تصویر صحنه سه‌بعدی دانلود شد.');
    } else {
      showFlash('error', 'موتور سه‌بعدی هنوز آماده نیست؛ به نمای سه‌بعدی بروید و دوباره تلاش کنید.');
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
