import { useState } from 'react';
import { Box, Layers, PlugZap, Sparkles } from 'lucide-react';
import type { RoomSceneComponent, ViewportStatus } from '../../contracts';
import { LIGHTING_PRESETS } from '../../data';
import { useRoomoraStore } from '../../store';
import { formatArea, formatMeters, toPersianDigits } from '../../utils/format';
import { Badge, Button, ErrorState, LoadingState, SegmentedControl, SuccessBanner } from '../ui';
import { FurnitureInspectorBar } from './FurnitureInspectorBar';
import { SchematicRoomPreview } from './SchematicRoomPreview';

export interface ViewportHostProps {
  /**
   * Optional real Three.js / React Three Fiber component built by Mostafa
   * (3D engine agent). When injected, `ViewportHost` mounts it directly and
   * wires every callback to the shared Zustand store.
   */
  roomSceneComponent?: RoomSceneComponent;
  isSceneLoading?: boolean;
  sceneError?: string | null;
}

export function ViewportHost({
  roomSceneComponent: RoomScene,
  isSceneLoading = false,
  sceneError = null,
}: ViewportHostProps) {
  const {
    editorMode,
    viewportMode,
    setViewportMode,
    dimensions,
    materials,
    curtain,
    lighting,
    furniture,
    bathroom,
    selectedFurnitureId,
    selectFurniture,
    moveFurniture,
    rotateFurniture,
  } = useRoomoraStore();

  // Allows MHM / Mostafa to preview UI states (Loading / Error / Ready) before WebGL mounts
  const [previewState, setPreviewState] = useState<ViewportStatus>('idle');

  const lightPreset = LIGHTING_PRESETS.find((l) => l.id === lighting.presetId) ?? LIGHTING_PRESETS[0];

  const renderSceneArea = () => {
    if (viewportMode === 'scene3d') {
      if (sceneError || (!RoomScene && previewState === 'error')) {
        return (
          <div className="h-full flex items-center justify-center p-6">
            <div className="w-full max-w-md space-y-3">
              <ErrorState
                title="خطا در راه‌اندازی موتور سه‌بعدی"
                description={
                  sceneError ??
                  'اتصال به زمینه WebGL برقرار نشد یا بارگذاری فایل‌های GLB با مشکل مواجه شد. می‌توانید دوباره تلاش کنید یا به نمای شماتیک برگردید.'
                }
                action={
                  <div className="flex items-center gap-2">
                    {!RoomScene && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPreviewState('idle')}
                      >
                        بازگشت به حالت اتصال
                      </Button>
                    )}
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setViewportMode('schematic')}
                    >
                      نمای شماتیک تعاملی
                    </Button>
                  </div>
                }
              />
            </div>
          </div>
        );
      }

      if (isSceneLoading || (!RoomScene && previewState === 'loading')) {
        return (
          <div className="h-full flex flex-col items-center justify-center p-6 gap-4">
            <LoadingState
              title="در حال بارگذاری صحنه سه‌بعدی…"
              description="مدل‌های GLB، بافت‌های PBR، پرده‌ها و نورپردازی انتخاب‌شده در حال آماده‌سازی هستند."
            />
            {!RoomScene && (
              <Button variant="ghost" size="sm" onClick={() => setPreviewState('idle')}>
                پایان پیش‌نمایش Loading
              </Button>
            )}
          </div>
        );
      }

      if (RoomScene) {
        return (
          <RoomScene
            editorMode={editorMode}
            dimensions={dimensions}
            materials={materials}
            curtain={curtain}
            lighting={lighting}
            furniture={furniture}
            bathroom={bathroom}
            selectedFurnitureId={selectedFurnitureId}
            onSelectFurniture={selectFurniture}
            onMoveFurniture={(id, x, z) => moveFurniture(id, x, z, false)}
            onRotateFurniture={rotateFurniture}
          />
        );
      }

      // Honest architectural integration slot for Mostafa's 3D engine
      return (
        <div className="h-full flex items-center justify-center p-5 overflow-y-auto">
          <div className="w-full max-w-xl rounded-[var(--radius-xl)] border border-border bg-surface/95 p-6 sm:p-7 text-center shadow-[var(--shadow-md)] space-y-5">
            <div>
              <div className="mx-auto mb-3 flex h-13 w-13 items-center justify-center rounded-2xl bg-accent-soft border border-accent-border text-accent">
                <PlugZap className="h-6 w-6" />
              </div>
              <Badge tone="accent" className="mb-2.5">
                اسلات اتصال موتور سه‌بعدی مصطفی (RoomScene)
              </Badge>
              <h3 className="text-base font-bold text-ink">
                آماده اتصال مستقیم به Three.js / React Three Fiber
              </h3>
              <p className="mt-2 text-xs text-ink-secondary leading-relaxed">
                این فضا هیچ رندر ساختگی نمایش نمی‌دهد. تمام تنظیمات اتاق، متریال‌ها، پرده، نورپردازی،
                مبلمان و حمام از استور مشترک Zustand آماده ارسال از طریق قرارداد{' '}
                <code className="rounded bg-surface-subtle px-1.5 py-0.5 text-[11px] font-mono text-ink" dir="ltr">
                  RoomSceneSlotProps
                </code>{' '}
                هستند.
              </p>
            </div>

            {previewState === 'ready' && (
              <SuccessBanner
                title="اتصال قرارداد آماده و تست‌شده است (Success State Preview)"
                description="پس از پاس‌دادن کامپوننت RoomScene، تمام تغییرات کاربر در لحظه به صحنه سه‌بعدی منتقل می‌شوند."
              />
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="rounded-[var(--radius-md)] bg-surface-subtle border border-border p-2.5">
                <p className="text-[10px] text-ink-muted">ابعاد زنده</p>
                <p className="mt-0.5 text-xs font-bold text-ink tabular-nums">
                  {toPersianDigits(dimensions.width)}×{toPersianDigits(dimensions.length)}
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] bg-surface-subtle border border-border p-2.5">
                <p className="text-[10px] text-ink-muted">مبلمان متصل</p>
                <p className="mt-0.5 text-xs font-bold text-ink tabular-nums">
                  {toPersianDigits(furniture.length)} عدد
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] bg-surface-subtle border border-border p-2.5">
                <p className="text-[10px] text-ink-muted">بازشوی پرده</p>
                <p className="mt-0.5 text-xs font-bold text-ink tabular-nums">
                  {curtain.enabled ? `${toPersianDigits(curtain.openPercent)}٪` : 'خاموش'}
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] bg-surface-subtle border border-border p-2.5">
                <p className="text-[10px] text-ink-muted">نور فعال</p>
                <p className="mt-0.5 text-xs font-bold text-ink truncate">{lightPreset.name}</p>
              </div>
            </div>

            {/* State preview controls for engineers verifying TASK 007 states */}
            <div className="pt-3 border-t border-border/80 space-y-2">
              <p className="text-[10px] text-ink-muted">
                پیش‌نمایش وضعیت‌های رابط کاربری اسلات 3D (ویژه بررسی یکپارچه‌سازی):
              </p>
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <Button
                  size="sm"
                  variant={previewState === 'idle' ? 'secondary' : 'ghost'}
                  onClick={() => setPreviewState('idle')}
                >
                  حالت آماده
                </Button>
                <Button
                  size="sm"
                  variant={previewState === 'loading' ? 'secondary' : 'ghost'}
                  onClick={() => setPreviewState('loading')}
                >
                  Loading
                </Button>
                <Button
                  size="sm"
                  variant={previewState === 'error' ? 'secondary' : 'ghost'}
                  onClick={() => setPreviewState('error')}
                >
                  Error
                </Button>
                <Button
                  size="sm"
                  variant={previewState === 'ready' ? 'secondary' : 'ghost'}
                  onClick={() => setPreviewState('ready')}
                >
                  Success
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Button
                variant="primary"
                size="md"
                iconStart={<Layers className="h-4 w-4" />}
                onClick={() => setViewportMode('schematic')}
              >
                بازگشت به نمای شماتیک تعاملی
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return <SchematicRoomPreview />;
  };

  return (
    <main
      className="relative flex-1 min-w-0 min-h-0 bg-architectural-grid overflow-hidden flex flex-col"
      aria-label="محیط پیش‌نمایش فضا"
    >
      {/* Floating top HUD inside viewport */}
      <div className="pointer-events-none absolute top-3.5 inset-x-3.5 z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-border bg-surface/92 backdrop-blur-sm px-3 py-1.5 shadow-[var(--shadow-xs)]">
          <span
            className="h-2 w-2 rounded-full bg-success shrink-0"
            aria-hidden="true"
          />
          <span className="text-[11px] font-semibold text-ink">
            {editorMode === 'bathroom' ? 'حالت حمام و سرویس' : 'چیدمان فضا'}
          </span>
          <span className="text-border-strong">·</span>
          <span className="text-[11px] text-ink-secondary tabular-nums">
            {formatArea(dimensions.width, dimensions.length)}
          </span>
          <span className="hidden sm:inline text-border-strong">·</span>
          <span className="hidden sm:inline text-[11px] text-ink-muted tabular-nums">
            ارتفاع {formatMeters(dimensions.height)}
          </span>
        </div>

        <div className="pointer-events-auto">
          <SegmentedControl
            ariaLabel="تغییر حالت پیش‌نمایش"
            value={viewportMode}
            onChange={setViewportMode}
            options={[
              {
                value: 'schematic',
                label: 'نمای شماتیک',
                icon: <Layers className="h-3.5 w-3.5" />,
              },
              {
                value: 'scene3d',
                label: RoomScene ? 'سه‌بعدی زنده' : 'اسلات 3D',
                icon: <Box className="h-3.5 w-3.5" />,
              },
            ]}
          />
        </div>
      </div>

      {/* Subtle hint pill when in schematic room mode with nothing selected */}
      {viewportMode === 'schematic' && editorMode === 'room' && !selectedFurnitureId && (
        <div className="pointer-events-none hidden sm:flex absolute bottom-4 right-4 z-10 items-center gap-1.5 rounded-full border border-border bg-surface/88 backdrop-blur-sm px-3 py-1 text-[11px] text-ink-secondary shadow-[var(--shadow-xs)]">
          <Sparkles className="h-3.5 w-3.5 text-terracotta" />
          <span>برای جابه‌جایی، چرخش یا ویرایش مشخصات، روی هر وسیله کلیک کنید</span>
        </div>
      )}

      <div className="flex-1 min-h-0 w-full pt-12 pb-2">{renderSceneArea()}</div>

      {/* Contextual floating bar shown on compact screens where left inspector is hidden */}
      <div className="lg:hidden">
        <FurnitureInspectorBar />
      </div>
    </main>
  );
}
