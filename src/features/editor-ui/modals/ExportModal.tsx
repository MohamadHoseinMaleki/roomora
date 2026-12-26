import { useEffect, useState } from 'react';
import { Download, FileJson, Image as ImageIcon, RefreshCw } from 'lucide-react';
import type { ViewportExportHandler } from '../../../contracts';
import { useRoomoraStore } from '../../../store';
import { renderDesignSheetPng } from '../../../utils/exportCanvas';
import { Badge, Button, ErrorState, LoadingState, Modal, SuccessBanner } from '../../../components/ui';

export interface ExportModalProps {
  /** Optional custom capture handler from the 3D WebGL engine. */
  exportViewportHandler?: ViewportExportHandler;
}

export function ExportModal({ exportViewportHandler }: ExportModalProps) {
  const {
    isExportModalOpen,
    setExportModalOpen,
    projectName,
    editorMode,
    dimensions,
    materials,
    curtain,
    lighting,
    furniture,
    bathroom,
    presetId,
    pushToast,
  } = useRoomoraStore();

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [downloadedSuccess, setDownloadedSuccess] = useState(false);

  const generatePreview = async () => {
    setIsGenerating(true);
    setErrorMsg(null);
    try {
      if (exportViewportHandler) {
        const result = await exportViewportHandler();
        if (typeof result === 'string') {
          setPreviewUrl(result);
        } else {
          setPreviewUrl(URL.createObjectURL(result));
        }
      } else {
        const dataUrl = await renderDesignSheetPng({
          projectName,
          editorMode,
          dimensions,
          materials,
          curtain,
          lighting,
          furniture,
          bathroom,
        });
        setPreviewUrl(dataUrl);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'تولید تصویر خروجی با خطا مواجه شد.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (isExportModalOpen) {
      setDownloadedSuccess(false);
      void generatePreview();
    } else {
      setPreviewUrl(null);
      setErrorMsg(null);
      setDownloadedSuccess(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isExportModalOpen]);

  const handleDownloadPng = () => {
    if (!previewUrl) return;
    const link = document.createElement('a');
    link.href = previewUrl;
    const safeName = projectName.trim().replace(/\s+/g, '-') || 'roomora-design';
    link.download = `${safeName}.png`;
    link.click();
    setDownloadedSuccess(true);
    pushToast({
      title: 'تصویر PNG با موفقیت دانلود شد',
      tone: 'success',
    });
  };

  const handleDownloadJson = () => {
    const payload = {
      schema: 'roomora.design.v1',
      exportedAt: new Date().toISOString(),
      projectName,
      editorMode,
      presetId,
      dimensions,
      materials,
      curtain,
      lighting,
      furniture,
      bathroom,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeName = projectName.trim().replace(/\s+/g, '-') || 'roomora-design';
    link.download = `${safeName}.json`;
    link.click();
    URL.revokeObjectURL(url);
    pushToast({
      title: 'فایل پشتیبان JSON دانلود شد',
      description: 'آماده اشتراک‌گذاری و بارگذاری در موتور سه‌بعدی.',
      tone: 'info',
    });
  };

  return (
    <Modal
      open={isExportModalOpen}
      onClose={() => setExportModalOpen(false)}
      title="خروجی تصویر و فایل پروژه"
      description={
        exportViewportHandler
          ? 'خروجی مستقیم از دوربین فعال موتور سه‌بعدی'
          : 'خروجی برگه شماتیک باکیفیت شامل ابعاد، متریال‌ها و چیدمان فعلی (۱۶۰۰×۱۰۰۰)'
      }
      size="xl"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <Button
            variant="ghost"
            size="sm"
            iconStart={<FileJson className="h-4 w-4" />}
            onClick={handleDownloadJson}
          >
            دانلود JSON پروژه
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              iconStart={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={() => void generatePreview()}
              loading={isGenerating}
            >
              تولید مجدد
            </Button>
            <Button
              variant="primary"
              size="sm"
              iconStart={<Download className="h-4 w-4" />}
              onClick={handleDownloadPng}
              disabled={!previewUrl || isGenerating}
            >
              دانلود تصویر PNG
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-ink-secondary">
            <ImageIcon className="h-4 w-4 text-accent" />
            <span>پیش‌نمایش خروجی نهایی</span>
          </div>
          <Badge tone={exportViewportHandler ? 'success' : 'accent'}>
            {exportViewportHandler ? 'رندر WebGL' : 'برگه شماتیک PNG'}
          </Badge>
        </div>

        {downloadedSuccess && (
          <SuccessBanner
            title="خروجی تصویر آماده و دانلود شد"
            description="در صورت نیاز می‌توانید فایل پشتیبان JSON را نیز ذخیره کنید تا در موتور سه‌بعدی بازیابی شود."
          />
        )}

        <div className="relative overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface-subtle aspect-[16/10] flex items-center justify-center">
          {isGenerating ? (
            <LoadingState
              title="در حال ساخت پیش‌نمایش خروجی…"
              description="اطلاعات ابعاد، رنگ‌ها و چیدمان در تصویر اعمال می‌شوند."
            />
          ) : errorMsg ? (
            <div className="p-5 w-full max-w-md">
              <ErrorState
                compact
                title="خطا در تولید خروجی تصویر"
                description={errorMsg}
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void generatePreview()}
                  >
                    تلاش دوباره
                  </Button>
                }
              />
            </div>
          ) : previewUrl ? (
            <img
              src={previewUrl}
              alt={`پیش‌نمایش خروجی ${projectName}`}
              className="w-full h-full object-contain"
            />
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
