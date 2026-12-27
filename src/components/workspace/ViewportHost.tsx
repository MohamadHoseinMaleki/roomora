// ViewportHost — ported from moh Task 011 (components/editor/ViewportHost)
// in Task 019 (S5) and connected to the canonical 3D engine through
// src/integration/engineSceneAdapter. Moh's RoomScene slot props are NOT
// used: the canonical <Viewport/> reads the canonical store directly.
// The schematic/3D toggle switches between the live 3D scene and the
// canonical-data SchematicRoomPreview; both edit the same store state.
import { Box, Layers } from 'lucide-react';
import { useRoomoraStore } from '@/store/useRoomoraStore';
import { SegmentedControl } from '@/components/ui';
import type { ShellViewportMode } from '@/integration/mohUiAdapter';
import {
  buildShellViewModel,
  normalizeDeg,
  shellEditToPatch,
} from '@/integration/mohUiAdapter';
import type { FurnitureItem } from '@/shared/contracts';
import { CanonicalSceneViewport } from '@/integration/engineSceneAdapter';
import { faNum } from '@/lib/utils';
import { SchematicRoomPreview } from './SchematicRoomPreview';
import { InspectorSlot } from './inspector/InspectorSlot';

export interface ViewportHostProps {
  mode: ShellViewportMode;
  onModeChange: (mode: ShellViewportMode) => void;
  onDeleteItem?: (item: FurnitureItem) => void;
}

export function ViewportHost({ mode, onModeChange, onDeleteItem }: ViewportHostProps) {
  const project = useRoomoraStore((s) => s.project);
  const selectedId = useRoomoraStore((s) => s.selectedId);
  const select = useRoomoraStore((s) => s.select);
  const updateItem = useRoomoraStore((s) => s.updateItem);

  const vm = buildShellViewModel(project, selectedId);

  const moveItem = (id: string, x: number, z: number) => {
    const item = project.furniture.find((f) => f.id === id);
    if (!item) return;
    updateItem(id, shellEditToPatch(item, { x, z }));
  };

  const rotateItem = (id: string) => {
    const item = project.furniture.find((f) => f.id === id);
    const shell = vm.furniture.find((f) => f.instanceId === id);
    if (!item || !shell) return;
    updateItem(id, shellEditToPatch(item, { rotationDeg: normalizeDeg(shell.rotationDeg + 45) }));
  };

  return (
    <main
      className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-canvas"
      aria-label="محیط پیش‌نمایش فضا"
    >
      {/* Non-overlapping docked viewport sub-header bar (keeps 2D/3D switcher
          and mode pill fully separated from SceneCanvas's internal HUDs) */}
      <div className="z-20 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-line/80 bg-surface/95 px-3 py-2 backdrop-blur-sm sm:px-3.5">
        <div className="flex min-w-0 items-center gap-2 rounded-full border border-line bg-surface-subtle/80 px-2.5 py-1">
          <span className="h-2 w-2 shrink-0 rounded-full bg-success" aria-hidden="true" />
          <span className="truncate text-[11px] font-semibold text-inkWarm">
            {vm.editorMode === 'bathroom' ? 'حالت حمام و سرویس' : 'چیدمان فضا'}
          </span>
          <span className="text-line-strong">·</span>
          <span className="tabular-nums whitespace-nowrap text-[11px] text-inkWarm-secondary">
            {faNum(vm.area, 1)} مترمربع
          </span>
          <span className="hidden text-line-strong sm:inline">·</span>
          <span className="hidden tabular-nums whitespace-nowrap text-[11px] text-inkWarm-muted sm:inline">
            ارتفاع {faNum(vm.dimensions.height, 1)} متر
          </span>
        </div>

        <SegmentedControl<ShellViewportMode>
          ariaLabel="تغییر حالت پیش‌نمایش"
          value={mode}
          onChange={onModeChange}
          options={[
            { value: 'schematic', label: 'نمای شماتیک', icon: <Layers className="h-3.5 w-3.5" /> },
            { value: 'scene3d', label: 'سه‌بعدی زنده', icon: <Box className="h-3.5 w-3.5" /> },
          ]}
        />
      </div>

      {mode === 'scene3d' ? (
        <div className="relative min-h-0 flex-1 w-full overflow-hidden">
          <CanonicalSceneViewport />
          <InspectorSlot raised onDeleteItem={onDeleteItem} />
        </div>
      ) : (
        <div className="relative min-h-0 flex-1 w-full overflow-hidden bg-surface-subtle/60 p-3 sm:p-4">
          <SchematicRoomPreview
            dimensions={vm.dimensions}
            wallColor={project.wall.color}
            floorColor={project.floor.color}
            curtain={project.curtain}
            bathroom={{ enabled: project.bathroom.enabled, floorColor: project.bathroom.floorColor }}
            furniture={vm.furniture}
            selectedId={selectedId}
            onSelect={select}
            onMove={moveItem}
            onRotate={rotateItem}
          />
          <InspectorSlot onDeleteItem={onDeleteItem} />
        </div>
      )}
    </main>
  );
}
