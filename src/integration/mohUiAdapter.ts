// ---------------------------------------------------------------------------
// Roomora — mohUiAdapter (Task 019 / S5 workspace-shell integration seam)
// ---------------------------------------------------------------------------
// The workspace shell ported from agent moh's Task 011 (TopToolbar,
// SidePanelNav, ViewportHost, panels, modals) speaks in its own UI shapes:
//   - dimensions use `length` for depth (canonical: `depth`)
//   - furniture items use instanceId / catalogId / x / z / rotationDeg
//     (canonical: id / type / position[3] / rotationY radians)
//   - lighting is a preset object (canonical: LightingPresetId)
//   - curtain openness is a percent (canonical: open 0..1)
//   - editor mode is room|bathroom (canonical: RoomKind incl. living/bedroom)
//
// This module is the ONLY translation layer between that shell view-model
// and the canonical Zustand store / contracts. Shell components consume
// `ShellViewModel` + the patch helpers below; they never import moh's store,
// contracts or data. Canonical data (project, furniture, lighting) is never
// reshaped — conversions are pure, lossless and round-trippable (see
// __tests__/mohUiAdapter.test.ts). Clamping/bounds stay the store's job:
// patches produced here are applied via `updateItem`, which clamps.
// ---------------------------------------------------------------------------

import type {
  DesignProject,
  FurnitureItem,
  FurnitureType,
  LightingPresetId,
  RoomDimensions,
  RoomKind,
} from '@/shared/contracts';
import { FURNITURE } from '@/data/furniture';
import { LIGHTING_PRESETS } from '@/data/presets';
import { ASSET_CATALOG } from '@/data/assetCatalogAdapter';

/** Shell tabs (moh EditorTabId). Pure UI state — never persisted. */
export type EditorTabId = 'room' | 'materials' | 'curtains' | 'furniture' | 'lighting' | 'bathroom';

/** Shell editor mode (moh). Canonical equivalent is RoomKind. */
export type ShellEditorMode = 'room' | 'bathroom';

/** Shell viewport mode (moh): interactive schematic vs live 3D scene. */
export type ShellViewportMode = 'schematic' | 'scene3d';

// ---------------------------------------------------------------------------
// Angle helpers (canonical rotationY is radians; shell displays degrees)
// ---------------------------------------------------------------------------

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/** Normalize an angle in degrees to the (-180, 180] display range. */
export function normalizeDeg(deg: number): number {
  let d = deg % 360;
  if (d > 180) d -= 360;
  if (d <= -180) d += 360;
  return d;
}

// ---------------------------------------------------------------------------
// Dimensions: canonical `depth` <-> shell `length` (meters everywhere)
// ---------------------------------------------------------------------------

export interface ShellDimensions {
  width: number;
  /** canonical RoomDimensions.depth */
  length: number;
  height: number;
}

export function toShellDimensions(dims: RoomDimensions): ShellDimensions {
  return { width: dims.width, length: dims.depth, height: dims.height };
}

export function fromShellDimensions(dims: ShellDimensions): RoomDimensions {
  return { width: dims.width, depth: dims.length, height: dims.height };
}

export function shellArea(dims: ShellDimensions): number {
  return dims.width * dims.length;
}

// ---------------------------------------------------------------------------
// Furniture items: canonical FurnitureItem <-> shell item
// Footprint = catalog size [W,H,D] projected to W×D, uniform scale applied.
// ---------------------------------------------------------------------------

export interface ShellFurnitureItem {
  instanceId: string;
  catalogId: FurnitureType;
  /** Persian catalog label (display only) */
  label: string;
  x: number;
  y: number;
  z: number;
  /** degrees, normalized to (-180, 180] for display */
  rotationDeg: number;
  scale: number;
  /** canonical optional color override — undefined means "catalog default" */
  color?: string;
  /** footprint in meters (scale applied), used by the 2D schematic */
  footprint: { width: number; depth: number };
}

export function toShellFurnitureItem(item: FurnitureItem): ShellFurnitureItem {
  const def = FURNITURE[item.type];
  return {
    instanceId: item.id,
    catalogId: item.type,
    label: def?.label ?? item.type,
    x: item.position[0],
    y: item.position[1],
    z: item.position[2],
    rotationDeg: normalizeDeg(radToDeg(item.rotationY)),
    scale: item.scale,
    color: item.color,
    footprint: def
      ? { width: def.size[0] * item.scale, depth: def.size[2] * item.scale }
      : { width: 0.5 * item.scale, depth: 0.5 * item.scale },
  };
}

export function fromShellFurnitureItem(shell: ShellFurnitureItem): FurnitureItem {
  return {
    id: shell.instanceId,
    type: shell.catalogId,
    position: [shell.x, shell.y, shell.z],
    rotationY: degToRad(shell.rotationDeg),
    scale: shell.scale,
    color: shell.color,
  };
}

/** Canonical color for display: item override ?? catalog default. */
export function displayColor(item: ShellFurnitureItem): string {
  return item.color ?? FURNITURE[item.catalogId]?.color ?? '#999999';
}

/**
 * Convert a shell-space edit (e.g. inspector sliders in degrees/meters,
 * 2D schematic drags) into a canonical Partial<FurnitureItem> for
 * `updateItem`. `current` supplies untouched axes so an X-only edit never
 * zeroes Y/Z. Undefined edit fields leave the canonical value unchanged.
 */
export function shellEditToPatch(
  current: FurnitureItem,
  edit: Partial<Pick<ShellFurnitureItem, 'x' | 'y' | 'z' | 'rotationDeg' | 'scale' | 'color'>>,
): Partial<FurnitureItem> {
  const patch: Partial<FurnitureItem> = {};
  if (edit.x !== undefined || edit.y !== undefined || edit.z !== undefined) {
    patch.position = [
      edit.x ?? current.position[0],
      edit.y ?? current.position[1],
      edit.z ?? current.position[2],
    ];
  }
  if (edit.rotationDeg !== undefined) patch.rotationY = degToRad(edit.rotationDeg);
  if (edit.scale !== undefined) patch.scale = edit.scale;
  if (edit.color !== undefined) patch.color = edit.color;
  return patch;
}

// ---------------------------------------------------------------------------
// Editor mode <-> canonical room kind
// ---------------------------------------------------------------------------

export function editorModeFromKind(kind: RoomKind): ShellEditorMode {
  return kind === 'bathroom' ? 'bathroom' : 'room';
}

/**
 * Canonical kind for a shell editor mode. Switching back to "room" keeps
 * the previous living/bedroom kind when the caller remembers it; falling
 * back to 'living' matches the canonical default room kind.
 */
export function kindForEditorMode(mode: ShellEditorMode, currentKind: RoomKind): RoomKind {
  if (mode === 'bathroom') return 'bathroom';
  return currentKind === 'bathroom' ? 'living' : currentKind;
}

// ---------------------------------------------------------------------------
// Licence attribution (CC BY 4.0 wardrobe etc.) — verbatim from the catalog
// ---------------------------------------------------------------------------

export function getLicenseAttribution(type: FurnitureType): string | undefined {
  return ASSET_CATALOG.find((entry) => entry.id === type)?.model.licenseAttribution;
}

// ---------------------------------------------------------------------------
// Whole-project view-model consumed by the shell (read-only snapshot)
// ---------------------------------------------------------------------------

export interface ShellViewModel {
  kind: RoomKind;
  editorMode: ShellEditorMode;
  dimensions: ShellDimensions;
  area: number;
  furniture: ShellFurnitureItem[];
  itemCount: number;
  selectedId: string | null;
  selectedItem: ShellFurnitureItem | null;
  lightingPresetId: LightingPresetId;
  lightingLabel: string;
  curtainEnabled: boolean;
  /** 0..100 */
  curtainOpenPercent: number;
  bathroomEnabled: boolean;
}

export function buildShellViewModel(project: DesignProject, selectedId: string | null): ShellViewModel {
  const furniture = project.furniture.map(toShellFurnitureItem);
  const lightingLabel =
    LIGHTING_PRESETS.find((p) => p.id === project.lighting)?.name ?? project.lighting;
  const dimensions = toShellDimensions(project.dimensions);
  return {
    kind: project.kind,
    editorMode: editorModeFromKind(project.kind),
    dimensions,
    area: shellArea(dimensions),
    furniture,
    itemCount: furniture.length,
    selectedId,
    selectedItem: furniture.find((f) => f.instanceId === selectedId) ?? null,
    lightingPresetId: project.lighting,
    lightingLabel,
    curtainEnabled: project.curtain.enabled,
    curtainOpenPercent: Math.round(project.curtain.open * 100),
    bathroomEnabled: project.bathroom.enabled,
  };
}
