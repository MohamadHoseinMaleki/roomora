import type { BathroomConfig, RoomKind, RoomoraProject } from './types';
import { makePresetItems, ROOM_PRESETS } from '@/data/presets';
import { uid } from '@/lib/utils';

// ---------------------------------------------------------------------------
// Project defaults (Task 005 — extracted from the monolithic store).
// `createDefaultProject` is here so validation/persistence can build a
// complete fallback project without importing the store itself.
// ---------------------------------------------------------------------------

export const DEFAULT_BATHROOM: BathroomConfig = {
  enabled: false,
  wallColor: '#e2e8f0',
  wallMaterial: 'tile',
  floorColor: '#d8dee9',
  floorMaterial: 'tile',
  hasToilet: true,
  hasSink: true,
  hasBathtub: true,
  hasShower: false,
  hasMirror: true,
};

/** A brand-new project from the first Iranian preset ("پذیرایی ایرانی"). */
export function createDefaultProject(): RoomoraProject {
  const now = Date.now();
  const preset = ROOM_PRESETS[0];
  return {
    id: uid(),
    name: 'پذیرایی رومورا',
    createdAt: now,
    updatedAt: now,
    kind: 'living',
    dimensions: { width: preset.width, depth: preset.depth, height: preset.height },
    wall: { color: '#f5f0e6', material: 'wallpaper' },
    floor: { color: '#a06a3c', material: 'parquet' },
    curtain: { enabled: true, color: '#e7d3b1', material: 'linen', open: 0.55 },
    bathroom: { ...DEFAULT_BATHROOM },
    lighting: 'evening',
    furniture: makePresetItems(preset, uid),
  };
}

/** Wall/floor defaults applied when a preset of this kind is chosen. */
export function kindDefaultsForPreset(
  kind: RoomKind,
): Pick<RoomoraProject, 'wall' | 'floor'> {
  switch (kind) {
    case 'bathroom':
      return {
        wall: { material: 'tile', color: '#e2e8f0' },
        floor: { material: 'tile', color: '#d8dee9' },
      };
    case 'bedroom':
      return {
        wall: { material: 'paint', color: '#efe7d8' },
        floor: { material: 'parquet', color: '#a06a3c' },
      };
    case 'living':
      return {
        wall: { material: 'wallpaper', color: '#f5f0e6' },
        floor: { material: 'parquet', color: '#a06a3c' },
      };
  }
}
