// FurnitureInspectorBar — quick actions for the selected furniture item.
// Ported from moh Task 011 (components/editor/FurnitureInspectorBar) in
// Task 019 (S5): same control set (color, rotate, nudge, duplicate, remove,
// deselect) rewired to canonical store actions via mohUiAdapter patches.
// Shown over the schematic viewport (the 3D view already has its gizmo
// toolbar); the store clamps every edit.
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
import { useRoomoraStore } from '@/store/useRoomoraStore';
import { IconButton } from '@/components/ui';
import {
  displayColor,
  normalizeDeg,
  radToDeg,
  shellEditToPatch,
  toShellFurnitureItem,
} from '@/integration/mohUiAdapter';
import { faNum } from '@/lib/utils';
import { WardrobeCredit } from './WardrobeCredit';

export function FurnitureInspectorBar() {
  const selectedId = useRoomoraStore((s) => s.selectedId);
  const item = useRoomoraStore((s) => s.project.furniture.find((f) => f.id === s.selectedId) ?? null);
  const select = useRoomoraStore((s) => s.select);
  const updateItem = useRoomoraStore((s) => s.updateItem);
  const duplicateItem = useRoomoraStore((s) => s.duplicateItem);
  const removeItem = useRoomoraStore((s) => s.removeItem);

  if (!item || !selectedId) return null;

  const shell = toShellFurnitureItem(item);
  const rotateBy = (deg: number) =>
    updateItem(item.id, shellEditToPatch(item, { rotationDeg: normalizeDeg(shell.rotationDeg + deg) }));
  const nudge = (dx: number, dz: number) =>
    updateItem(item.id, shellEditToPatch(item, { x: item.position[0] + dx, z: item.position[2] + dz }));

  return (
    <div
      className="pointer-events-none absolute bottom-4 left-1/2 z-20 max-w-[calc(100%-1.5rem)] -translate-x-1/2 animate-fade-up"
      role="region"
      aria-label="کنترل مبلمان انتخاب‌شده"
    >
      <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-[22px] border border-line bg-surface/95 px-3.5 py-2.5 shadow-warm-lg backdrop-blur-md">
        {/* Item label + coordinates */}
        <div className="flex items-center gap-2 border-l border-line pl-2">
          <span
            className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
            style={{ backgroundColor: displayColor(shell) }}
          />
          <div className="min-w-0">
            <p className="max-w-[140px] truncate text-xs font-bold text-inkWarm">{shell.label}</p>
            <p className="tabular-nums text-[10px] text-inkWarm-muted">
              {faNum(normalizeDeg(radToDeg(item.rotationY)), 0)}° · X:{faNum(item.position[0], 1)} Z:
              {faNum(item.position[2], 1)}
            </p>
          </div>
        </div>

        {/* Color picker (canonical pattern from FurniturePanel) */}
        <div className="flex items-center gap-1 border-l border-line pl-2">
          <label
            className="relative h-6 w-6 overflow-hidden rounded-full border border-black/15 transition-transform hover:scale-105"
            title="انتخاب رنگ"
            style={{ backgroundColor: displayColor(shell) }}
          >
            <input
              type="color"
              value={displayColor(shell)}
              aria-label={`تغییر رنگ ${shell.label}`}
              onChange={(e) => updateItem(item.id, { color: e.target.value })}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </label>
          {item.type === 'wardrobe' && (
            <span className="max-w-[170px]">
              <WardrobeCredit type={item.type} />
            </span>
          )}
        </div>

        {/* Rotate controls */}
        <div className="flex items-center gap-0.5 border-l border-line pl-2">
          <IconButton
            label="چرخش ۱۵ درجه پادساعتگرد"
            size="sm"
            onClick={() => rotateBy(-15)}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton
            label="چرخش ۴۵ درجه ساعتگرد"
            size="sm"
            onClick={() => rotateBy(45)}
          >
            <RotateCw className="h-3.5 w-3.5" />
          </IconButton>
        </div>

        {/* Nudge arrows */}
        <div className="hidden items-center gap-0.5 border-l border-line pl-2 sm:flex">
          <IconButton label="انتقال به راست" size="sm" onClick={() => nudge(0.2, 0)}>
            <ArrowRight className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton label="انتقال به بالا" size="sm" onClick={() => nudge(0, -0.2)}>
            <ArrowUp className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton label="انتقال به پایین" size="sm" onClick={() => nudge(0, 0.2)}>
            <ArrowDown className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton label="انتقال به چپ" size="sm" onClick={() => nudge(-0.2, 0)}>
            <ArrowLeft className="h-3.5 w-3.5" />
          </IconButton>
        </div>

        {/* Duplicate / Remove / Close */}
        <div className="flex items-center gap-0.5">
          <IconButton label="تکثیر" size="sm" onClick={() => duplicateItem(item.id)}>
            <Copy className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton label="حذف" size="sm" variant="danger" onClick={() => removeItem(item.id)}>
            <Trash2 className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton label="لغو انتخاب" size="sm" onClick={() => select(null)}>
            <X className="h-3.5 w-3.5" />
          </IconButton>
        </div>
      </div>
    </div>
  );
}
