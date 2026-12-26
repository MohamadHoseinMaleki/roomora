import type {
  FloorMaterialType,
  FurnitureItemState,
  LightingPresetId,
  RoomMaterials,
  RoomPresetId,
  RoomProject,
  WallMaterialType,
  WallVisibilityMode,
} from '../../types/room';
import { clampPositionToRoom } from './clampPosition';
import { FURNITURE_BY_TYPE, isFurnitureType } from './furnitureCatalog';
import { DEFAULT_PRESET, clampDimensions, isRoomPresetId } from './presets';

export const DEFAULT_ROOM_MATERIALS: RoomMaterials = {
  wallColor: '#f2e8dc',
  wallMaterial: 'painted',
  floorColor: '#c9a876',
  floorMaterial: 'wood',
  wallRoughness: 0.9,
  floorRoughness: 0.6,
  ceilingVisible: true,
  ceilingColor: '#ffffff',
};

export const DEFAULT_WALL_VISIBILITY: WallVisibilityMode = 'all';

const FLOOR_MATERIALS: FloorMaterialType[] = ['wood', 'tile', 'carpet', 'stone'];
const WALL_MATERIALS: WallMaterialType[] = ['painted', 'plaster', 'tile', 'woodPanel'];
const LIGHTING_PRESETS: LightingPresetId[] = ['day', 'sunset', 'night'];
const WALL_VISIBILITY_MODES: WallVisibilityMode[] = ['all', 'open', 'none'];
const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function clamp01(value: unknown, fallback: number): number {
  return Math.min(1, Math.max(0, finiteNumber(value, fallback)));
}

function hexColor(value: unknown, fallback: string): string {
  return typeof value === 'string' && HEX_COLOR.test(value.trim())
    ? value.trim()
    : fallback;
}

function normalizeAngle(value: unknown): number {
  const angle = finiteNumber(value, 0);
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

function normalizeMaterials(input: unknown): RoomMaterials {
  const raw: UnknownRecord = isRecord(input) ? input : {};
  return {
    wallColor: hexColor(raw.wallColor, DEFAULT_ROOM_MATERIALS.wallColor),
    wallMaterial: WALL_MATERIALS.includes(raw.wallMaterial as WallMaterialType)
      ? (raw.wallMaterial as WallMaterialType)
      : DEFAULT_ROOM_MATERIALS.wallMaterial,
    floorColor: hexColor(raw.floorColor, DEFAULT_ROOM_MATERIALS.floorColor),
    floorMaterial: FLOOR_MATERIALS.includes(raw.floorMaterial as FloorMaterialType)
      ? (raw.floorMaterial as FloorMaterialType)
      : DEFAULT_ROOM_MATERIALS.floorMaterial,
    wallRoughness: clamp01(raw.wallRoughness, DEFAULT_ROOM_MATERIALS.wallRoughness),
    floorRoughness: clamp01(raw.floorRoughness, DEFAULT_ROOM_MATERIALS.floorRoughness),
    ceilingVisible:
      typeof raw.ceilingVisible === 'boolean'
        ? raw.ceilingVisible
        : DEFAULT_ROOM_MATERIALS.ceilingVisible,
    ceilingColor: hexColor(raw.ceilingColor, DEFAULT_ROOM_MATERIALS.ceilingColor),
  };
}

function normalizeWallVisibility(raw: UnknownRecord): WallVisibilityMode {
  if (WALL_VISIBILITY_MODES.includes(raw.wallVisibility as WallVisibilityMode)) {
    return raw.wallVisibility as WallVisibilityMode;
  }
  // Legacy shapes from earlier builds / other agents.
  if (typeof raw.wallsVisible === 'boolean') {
    return raw.wallsVisible ? 'all' : 'none';
  }
  if (isRecord(raw.visibleWalls)) {
    const v = raw.visibleWalls;
    const flags = [v.back, v.front, v.left, v.right];
    if (flags.every((f) => f === false)) return 'none';
    if (v.back === true && v.left === true && v.front === false && v.right === false) {
      return 'open';
    }
  }
  return DEFAULT_WALL_VISIBILITY;
}

function normalizeFurniture(
  input: unknown,
  dimensions: RoomProject['dimensions'],
): FurnitureItemState[] {
  if (!Array.isArray(input)) return [];
  const seenIds = new Set<string>();
  const items: FurnitureItemState[] = [];

  input.forEach((entry, index) => {
    if (!isRecord(entry) || !isFurnitureType(entry.type)) return;
    const type = entry.type;

    let id = typeof entry.id === 'string' && entry.id.trim() ? entry.id.trim() : '';
    if (!id || seenIds.has(id)) {
      id = `${type}-${index + 1}`;
      let suffix = 1;
      while (seenIds.has(id)) id = `${type}-${index + 1}-${++suffix}`;
    }
    seenIds.add(id);

    const rawPos = Array.isArray(entry.position) ? entry.position : [];
    const position: [number, number, number] = [
      finiteNumber(rawPos[0], 0),
      finiteNumber(rawPos[1], 0),
      finiteNumber(rawPos[2], 0),
    ];
    const rotationY = normalizeAngle(entry.rotationY);
    items.push({
      id,
      type,
      position: clampPositionToRoom(position, rotationY, type, dimensions),
      rotationY,
      color: hexColor(entry.color, FURNITURE_BY_TYPE[type].defaultColor),
    });
  });

  return items;
}

/**
 * Converts untrusted/legacy project data into a valid `RoomProject`:
 * fills defaults, validates enums/colours, clamps dimensions to the shared
 * limits and clamps every furniture footprint inside the room.
 * Returns null for data that is not an object at all.
 */
export function normalizeRoomProject(input: unknown): RoomProject | null {
  if (!isRecord(input)) return null;

  const dimensions = clampDimensions({
    width: finiteNumber(
      isRecord(input.dimensions) ? input.dimensions.width : undefined,
      DEFAULT_PRESET.dimensions.width,
    ),
    depth: finiteNumber(
      isRecord(input.dimensions) ? input.dimensions.depth : undefined,
      DEFAULT_PRESET.dimensions.depth,
    ),
    height: finiteNumber(
      isRecord(input.dimensions) ? input.dimensions.height : undefined,
      DEFAULT_PRESET.dimensions.height,
    ),
  });

  return {
    version: 1,
    presetId: (isRoomPresetId(input.presetId)
      ? input.presetId
      : DEFAULT_PRESET.id) as RoomPresetId,
    dimensions,
    materials: normalizeMaterials(input.materials),
    wallVisibility: normalizeWallVisibility(input),
    lighting: LIGHTING_PRESETS.includes(input.lighting as LightingPresetId)
      ? (input.lighting as LightingPresetId)
      : 'day',
    furniture: normalizeFurniture(input.furniture, dimensions),
  };
}
