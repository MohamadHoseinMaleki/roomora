export type LightingPresetId = 'day' | 'bright' | 'evening' | 'night';
export type WallMaterialId =
  | 'plain'
  | 'brick'
  | 'panel'
  | 'tile'
  | 'wallpaperDamask'
  | 'wallpaperFloral'
  | 'wallpaperGeo'
  | 'stone';
export type FloorMaterialId = 'wood' | 'parquet' | 'tile' | 'carpet' | 'marble' | 'stone';

export type FurnitureType =
  | 'sofa'
  | 'armchair'
  | 'coffeeTable'
  | 'tvConsole'
  | 'bookshelf'
  | 'diningTable'
  | 'chair'
  | 'bed'
  | 'wardrobe'
  | 'desk'
  | 'nightstand'
  | 'floorLamp'
  | 'plant'
  | 'rug'
  | 'toilet'
  | 'bathtub'
  | 'sink'
  | 'mirror'
  | 'shower'
  // Task 008: دارایی‌های تازه کاتالوگ
  | 'tv'
  | 'tvStand'
  | 'tableLamp'
  | 'rugPlain'
  | 'roundTable'
  | 'sideTable'
  | 'bathroomCabinet'
  | 'mirrorWall';

/** [width (x), depth (z), height (y)] به متر */
export type SizeTuple = [number, number, number];

export interface CatalogItem {
  id: FurnitureType;
  type: FurnitureType;
  nameFa: string;
  categoryFa: string;
  descriptionFa: string;
  defaultColor: string;
  size: SizeTuple;
  /** Task 004: مسیر دارایی سه‌بعدی؛ null یعنی مدل رویه‌ای داخلی */
  assetPath?: string | null;
  /** Task 004: مسیر بندانگشتی در صورت وجود */
  thumbnailPath?: string | null;
  /** Task 004: قالب دارایی رندرشونده */
  assetFormat?: 'glb' | 'procedural';
}

export interface FurnitureInstance {
  uid: string;
  catalogId: FurnitureType;
  type: FurnitureType;
  nameFa: string;
  /** [x, z] روی صفحه کف، مرکز اتاق مبدأ است */
  position: [number, number];
  /** درجه، ۰ یعنی رو به +Z (سمت بیننده) */
  rotationY: number;
  color: string;
}

export interface RoomConfig {
  width: number;
  depth: number;
  height: number;
  wallColor: string;
  wallMaterial: WallMaterialId;
  floorColor: string;
  floorMaterial: FloorMaterialId;
  curtainColor: string;
  lighting: LightingPresetId;
  layoutId: string;
}

export interface LayoutPresetItem {
  catalogId: FurnitureType;
  position: [number, number];
  rotationY: number;
  color?: string;
}

export interface LayoutPreset {
  id: string;
  nameFa: string;
  descriptionFa: string;
  room: RoomConfig;
  items: LayoutPresetItem[];
}

export interface SavedProject {
  id: string;
  nameFa: string;
  savedAt: string;
  room: RoomConfig;
  items: FurnitureInstance[];
}

export interface LightingPreset {
  id: LightingPresetId;
  labelFa: string;
  descriptionFa: string;
  ambientIntensity: number;
  ambientColor: string;
  sunIntensity: number;
  sunColor: string;
  sunPosition: [number, number, number];
  background: string;
  windowColor: string;
  exposure: number;
  lampGlow: boolean;
}
