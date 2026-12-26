import { CheckCircle2, CircleDashed, PlugZap, Sun } from 'lucide-react';
import { LIGHTING_PRESETS } from '../../data';
import { useRoomoraStore } from '../../store';
import { formatArea, formatDateFa, toPersianDigits } from '../../utils/format';

export interface StatusBarProps {
  is3DConnected: boolean;
}

export function StatusBar({ is3DConnected }: StatusBarProps) {
  const { dimensions, furniture, lighting, editorMode, isDirty, lastSavedAt } = useRoomoraStore();
  const activeLight = LIGHTING_PRESETS.find((l) => l.id === lighting.presetId) ?? LIGHTING_PRESETS[0];

  return (
    <footer className="h-8 shrink-0 border-t border-border bg-surface px-3 sm:px-4 flex items-center justify-between gap-3 text-[11px] text-ink-muted overflow-hidden">
      <div className="flex items-center gap-3 min-w-0">
        <span className="tabular-nums whitespace-nowrap">
          ابعاد: <strong className="font-semibold text-ink-secondary">{toPersianDigits(dimensions.width)} × {toPersianDigits(dimensions.length)}</strong> متر
        </span>
        <span className="hidden sm:inline text-border">•</span>
        <span className="hidden sm:inline tabular-nums whitespace-nowrap">
          مساحت: <strong className="font-semibold text-ink-secondary">{formatArea(dimensions.width, dimensions.length)}</strong>
        </span>
        {editorMode === 'room' && (
          <>
            <span className="hidden md:inline text-border">•</span>
            <span className="hidden md:inline tabular-nums whitespace-nowrap">
              اشیا: <strong className="font-semibold text-ink-secondary">{toPersianDigits(furniture.length)}</strong> عدد
            </span>
          </>
        )}
        <span className="hidden lg:inline text-border">•</span>
        <span className="hidden lg:inline-flex items-center gap-1 whitespace-nowrap">
          <Sun className="h-3 w-3 text-terracotta" />
          <span>{activeLight.name}</span>
        </span>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className="hidden md:inline-flex items-center gap-1">
          <PlugZap className={`h-3 w-3 ${is3DConnected ? 'text-success' : 'text-ink-muted'}`} />
          <span>{is3DConnected ? 'موتور 3D متصل' : 'نمای شماتیک (آماده اتصال 3D)'}</span>
        </span>

        <span className="inline-flex items-center gap-1">
          {isDirty ? (
            <>
              <CircleDashed className="h-3 w-3 text-warning" />
              <span className="text-warning">تغییرات ذخیره‌نشده</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-3 w-3 text-success" />
              <span>
                {lastSavedAt ? `ذخیره شده ${formatDateFa(lastSavedAt)}` : 'آماده طراحی'}
              </span>
            </>
          )}
        </span>
      </div>
    </footer>
  );
}
