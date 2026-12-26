import type { RoomDimensions, RoomPresetId } from '../../types/room';

export interface RoomPreset {
  id: RoomPresetId;
  labelFa: string;
  dimensions: RoomDimensions;
}

export const ROOM_PRESETS: RoomPreset[] = [
  { id: '3x4', labelFa: '۳×۴ متر', dimensions: { width: 3, depth: 4, height: 2.8 } },
  { id: '4x4', labelFa: '۴×۴ متر', dimensions: { width: 4, depth: 4, height: 2.9 } },
  { id: '4x5', labelFa: '۴×۵ متر', dimensions: { width: 4, depth: 5, height: 3.0 } },
  { id: '5x6', labelFa: '۵×۶ متر', dimensions: { width: 5, depth: 6, height: 3.2 } },
];

export const DEFAULT_PRESET: RoomPreset = ROOM_PRESETS[1]; // 4x4

export function isRoomPresetId(value: unknown): value is RoomPresetId {
  return (
    value === '3x4' || value === '4x4' || value === '4x5' || value === '5x6'
  );
}

export function getRoomPreset(id: RoomPresetId): RoomPreset {
  return ROOM_PRESETS.find((p) => p.id === id) ?? DEFAULT_PRESET;
}

export const DIMENSION_LIMITS = {
  width: { min: 2.5, max: 8, step: 0.1 },
  depth: { min: 2.5, max: 8, step: 0.1 },
  height: { min: 2.4, max: 4, step: 0.05 },
} as const;

export function clampDimensions(d: RoomDimensions): RoomDimensions {
  const c = (v: number, lim: { min: number; max: number }) =>
    Math.min(lim.max, Math.max(lim.min, Math.round(v * 100) / 100));
  return {
    width: c(d.width, DIMENSION_LIMITS.width),
    depth: c(d.depth, DIMENSION_LIMITS.depth),
    height: c(d.height, DIMENSION_LIMITS.height),
  };
}
