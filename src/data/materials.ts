import type {
  CurtainMaterial,
  FloorMaterial,
  WallMaterial,
} from '@/store/types';

export interface MaterialOpt<T extends string> {
  id: T;
  label: string;
  roughness: number;
  metalness: number;
  /** default tint when this material is selected */
  defaultColor: string;
}

export const WALL_MATERIALS: MaterialOpt<WallMaterial>[] = [
  { id: 'paint', label: 'رنگ', roughness: 0.9, metalness: 0, defaultColor: '#f5f0e6' },
  { id: 'wallpaper', label: 'کاغذدیواری', roughness: 0.85, metalness: 0, defaultColor: '#e7d3b1' },
  { id: 'brick', label: 'آجر', roughness: 0.95, metalness: 0, defaultColor: '#a8553a' },
  { id: 'wood', label: 'چوب', roughness: 0.7, metalness: 0, defaultColor: '#8b5a2b' },
  { id: 'tile', label: 'کاشی', roughness: 0.4, metalness: 0.05, defaultColor: '#e2e8f0' },
  { id: 'concrete', label: 'بتن', roughness: 0.95, metalness: 0, defaultColor: '#9ca3af' },
];

export const FLOOR_MATERIALS: MaterialOpt<FloorMaterial>[] = [
  { id: 'parquet', label: 'پارکت', roughness: 0.6, metalness: 0, defaultColor: '#a06a3c' },
  { id: 'wood', label: 'چوب', roughness: 0.65, metalness: 0, defaultColor: '#b07a43' },
  { id: 'tile', label: 'سرامیک', roughness: 0.35, metalness: 0.05, defaultColor: '#d8dee9' },
  { id: 'marble', label: 'مرمر', roughness: 0.25, metalness: 0.05, defaultColor: '#e5e7eb' },
  { id: 'stone', label: 'سنگ', roughness: 0.8, metalness: 0, defaultColor: '#8a8a82' },
  { id: 'carpet', label: 'فرش‌ماشینی', roughness: 1, metalness: 0, defaultColor: '#7f1d1d' },
];

export const CURTAIN_MATERIALS: MaterialOpt<CurtainMaterial>[] = [
  { id: 'cotton', label: 'نخی', roughness: 0.95, metalness: 0, defaultColor: '#f3e8d6' },
  { id: 'velvet', label: 'مخمل', roughness: 0.8, metalness: 0, defaultColor: '#7c2d12' },
  { id: 'linen', label: 'کتان', roughness: 0.9, metalness: 0, defaultColor: '#ead9b8' },
  { id: 'silk', label: 'ابریشم', roughness: 0.35, metalness: 0.1, defaultColor: '#fcd34d' },
];

/** Curated wall color swatches (Persian-friendly palette). */
export const WALL_COLORS = [
  '#f5f0e6',
  '#efe7d8',
  '#e7d3b1',
  '#d9c2a3',
  '#cbb89d',
  '#a8553a',
  '#b45309',
  '#7c2d12',
  '#64748b',
  '#475569',
  '#1f2937',
  '#0f172a',
];

export const FLOOR_COLORS = [
  '#a06a3c',
  '#b07a43',
  '#8b5a2b',
  '#6b4423',
  '#d8dee9',
  '#e5e7eb',
  '#cbd5e1',
  '#8a8a82',
  '#7f1d1d',
  '#991b1b',
  '#3f6212',
  '#1f2937',
];

export const CURTAIN_COLORS = [
  '#f3e8d6',
  '#ead9b8',
  '#e7d3b1',
  '#fcd34d',
  '#f59e0b',
  '#d97706',
  '#b45309',
  '#7c2d12',
  '#9a3412',
  '#7f1d1d',
  '#334155',
  '#1e293b',
];

export function wallMaterialDef(id: WallMaterial): MaterialOpt<WallMaterial> {
  return WALL_MATERIALS.find((m) => m.id === id) ?? WALL_MATERIALS[0];
}
export function floorMaterialDef(id: FloorMaterial): MaterialOpt<FloorMaterial> {
  return FLOOR_MATERIALS.find((m) => m.id === id) ?? FLOOR_MATERIALS[0];
}
export function curtainMaterialDef(
  id: CurtainMaterial,
): MaterialOpt<CurtainMaterial> {
  return CURTAIN_MATERIALS.find((m) => m.id === id) ?? CURTAIN_MATERIALS[0];
}
