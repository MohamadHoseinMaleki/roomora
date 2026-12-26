import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Copy,
  RotateCcw,
  RotateCw,
  Trash2,
  X,
} from 'lucide-react';
import { getCatalogItem } from '../../data';
import { useRoomoraStore } from '../../store';
import { formatDegrees, toPersianDigits } from '../../utils/format';
import { IconButton } from '../ui';

export function FurnitureInspectorBar() {
  const {
    editorMode,
    furniture,
    selectedFurnitureId,
    selectFurniture,
    rotateFurniture,
    nudgeFurniture,
    updateFurnitureColor,
    duplicateFurniture,
    removeFurniture,
  } = useRoomoraStore();

  if (editorMode !== 'room' || !selectedFurnitureId) return null;

  const item = furniture.find((f) => f.instanceId === selectedFurnitureId);
  if (!item) return null;

  const catalog = getCatalogItem(item.catalogId);

  return (
    <div
      className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100%-1.5rem)] animate-fade-up"
      role="region"
      aria-label="کنترل مبلمان انتخاب‌شده"
    >
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-[var(--radius-xl)] border border-border bg-surface/95 backdrop-blur-md px-3.5 py-2.5 shadow-[var(--shadow-lg)]">
        {/* Item label + coordinates */}
        <div className="flex items-center gap-2 pl-2 border-l border-border">
          <span
            className="h-3.5 w-3.5 rounded-full border border-black/15 shrink-0"
            style={{ backgroundColor: item.color }}
          />
          <div className="min-w-0">
            <p className="text-xs font-bold text-ink truncate max-w-[140px]">{item.label}</p>
            <p className="text-[10px] text-ink-muted tabular-nums">
              {formatDegrees(item.rotation)} · X:{toPersianDigits(item.x.toFixed(1))} Z:{toPersianDigits(item.z.toFixed(1))}
            </p>
          </div>
        </div>

        {/* Color options if available */}
        {catalog && catalog.colorOptions.length > 0 && (
          <div className="flex items-center gap-1 pl-2 border-l border-border">
            {catalog.colorOptions.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => updateFurnitureColor(item.instanceId, hex)}
                aria-label={`تغییر رنگ به ${hex}`}
                className={[
                  'h-5 w-5 rounded-full border transition-transform',
                  item.color.toLowerCase() === hex.toLowerCase()
                    ? 'scale-110 border-accent ring-2 ring-accent/25'
                    : 'border-black/15 hover:scale-105',
                ].join(' ')}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        )}

        {/* Rotate controls */}
        <div className="flex items-center gap-0.5 pl-2 border-l border-border">
          <IconButton
            label="چرخش ۱۵ درجه پادساعتگرد"
            size="sm"
            onClick={() => rotateFurniture(item.instanceId, item.rotation - 15)}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton
            label="چرخش ۴۵ درجه ساعتگرد"
            size="sm"
            onClick={() => rotateFurniture(item.instanceId, item.rotation + 45)}
          >
            <RotateCw className="h-3.5 w-3.5" />
          </IconButton>
        </div>

        {/* Nudge arrows */}
        <div className="hidden sm:flex items-center gap-0.5 pl-2 border-l border-border">
          <IconButton
            label="انتقال به راست"
            size="sm"
            onClick={() => nudgeFurniture(item.instanceId, 0.2, 0)}
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton
            label="انتقال به بالا"
            size="sm"
            onClick={() => nudgeFurniture(item.instanceId, 0, -0.2)}
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton
            label="انتقال به پایین"
            size="sm"
            onClick={() => nudgeFurniture(item.instanceId, 0, 0.2)}
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton
            label="انتقال به چپ"
            size="sm"
            onClick={() => nudgeFurniture(item.instanceId, -0.2, 0)}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </IconButton>
        </div>

        {/* Duplicate / Remove / Close */}
        <div className="flex items-center gap-0.5">
          <IconButton
            label="تکثیر"
            size="sm"
            onClick={() => duplicateFurniture(item.instanceId)}
          >
            <Copy className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton
            label="حذف"
            size="sm"
            variant="danger"
            onClick={() => removeFurniture(item.instanceId)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton
            label="لغو انتخاب"
            size="sm"
            onClick={() => selectFurniture(null)}
          >
            <X className="h-3.5 w-3.5" />
          </IconButton>
        </div>
      </div>
    </div>
  );
}
