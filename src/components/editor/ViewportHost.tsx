import { AlertCircle, Box, Layers, PlugZap, Sparkles } from 'lucide-react';
import type { RoomSceneComponent } from '../../contracts';
import { LIGHTING_PRESETS } from '../../data';
import { useRoomoraStore } from '../../store';
import { formatArea, formatMeters, toPersianDigits } from '../../utils/format';
import { Badge, Button, LoadingState, SegmentedControl } from '../ui';
import { FurnitureInspectorBar } from './FurnitureInspectorBar';
import { SchematicRoomPreview } from './SchematicRoomPreview';

export interface ViewportHostProps {
  /**
   * Optional real Three.js / React Three Fiber component injected later by the
   * 3D engine agent. When present, the viewport renders it directly and wires
   * every callback to the shared Zustand store.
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
    lighting,
    furniture,
    bathroom,
    selectedFurnitureId,
    selectFurniture,
    moveFurniture,
    rotateFurniture,
  } = useRoomoraStore();

  const lightPreset = LIGHTING_PRESETS.find((l) => l.id === lighting.presetId) ?? LIGHTING_PRESETS[0];

  const renderSceneArea = () => {
    if (viewportMode === 'scene3d') {
      if (sceneError) {
        return (
          <div className="h-full flex items-center justify-center p-6">
            <div className="max-w-md rounded-[var(--radius-xl)] border border-danger/25 bg-surface p-6 text-center shadow-[var(--shadow-sm)]">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-danger-soft text-danger">
                <AlertCircle className="h-6 w-6" />
              </div>
              <h3 className="text-sm font-bold text-ink">خطا در راه‌اندازی موتور سه‌بعدی</h3>
              <p className="mt-1.5 text-xs text-ink-secondary leading-relaxed">{sceneError}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => setViewportMode('schematic')}
              >
                بازگشت به نمای شماتیک تعاملی
              </Button>
            </div>
          </div>
        );
      }

      if (isSceneLoading) {
        return (
          <LoadingState
            title="در حال بارگذاری صحنه سه‌بعدی…"
            description="مدل‌های GLB، نورپردازی و متریال‌های انتخاب‌شده در حال آماده‌سازی هستند."
          />
        );
      }

      if (RoomScene) {
        return (
          <RoomScene
            editorMode={editorMode}
            dimensions={dimensions}
            materials={materials}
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

      // Honest architectural integration placeholder when 3D engine is not mounted yet
      return (
        <div className="h-full flex items-center justify-center p-5">
          <div className="w-full max-w-lg rounded-[var(--radius-xl)] border border-border bg-surface/95 p-6 sm:p-8 text-center shadow-[var(--shadow-md)]">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft border border-accent-border text-accent">
              <PlugZap className="h-6 w-6" />
            </div>
            <Badge tone="accent" className="mb-3">
              اسلات اتصال موتور سه‌بعدی (RoomScene)
            </Badge>
            <h3 className="text-base font-bold text-ink">
              آماده اتصال به رندر Three.js / React Three Fiber
            </h3>
            <p className="mt-2 text-xs text-ink-secondary leading-relaxed">
              در این نسخه مستقل رابط کاربری، موتور WebGL متصل نشده است. رابط{' '}
              <code className="rounded bg-surface-subtle px-1.5 py-0.5 text-[11px] font-mono text-ink" dir="ltr">
                RoomSceneSlotProps
              </code>{' '}
              و استور مشترک Zustand آماده‌اند تا کامپوننت{' '}
              <code className="rounded bg-surface-subtle px-1.5 py-0.5 text-[11px] font-mono text-ink" dir="ltr">
                RoomScene
              </code>{' '}
              بدون تغییر در پنل‌ها در این فضا قرار گیرد.
            </p>

            <div className="mt-5 grid grid-cols-3 gap-2 text-center">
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
                <p className="text-[10px] text-ink-muted">نور فعال</p>
                <p className="mt-0.5 text-xs font-bold text-ink truncate">{lightPreset.name}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <Button
                variant="primary"
                size="md"
                iconStart={<Layers className="h-4 w-4" />}
                onClick={() => setViewportMode('schematic')}
              >
                مشاهده نمای شماتیک تعاملی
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
        {/* Right-aligned (RTL start): Active mode + live meta */}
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

        {/* Left-aligned (RTL end): Viewport mode toggle */}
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
          <span>برای جابه‌جایی یا چرخش، روی هر وسیله کلیک کنید و بکشید</span>
        </div>
      )}

      {/* Main viewport canvas */}
      <div className="flex-1 min-h-0 w-full pt-12 pb-2">{renderSceneArea()}</div>

      {/* Floating contextual bar when furniture is selected */}
      <FurnitureInspectorBar />
    </main>
  );
}
