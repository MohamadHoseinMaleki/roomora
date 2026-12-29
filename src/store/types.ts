// ---------------------------------------------------------------------------
// Roomora — core domain types
// ---------------------------------------------------------------------------

export type Vec3 = [number, number, number];

export type WallMaterial = 'paint' | 'brick' | 'wood' | 'tile' | 'concrete' | 'wallpaper';
export type FloorMaterial = 'wood' | 'tile' | 'marble' | 'carpet' | 'stone' | 'parquet';
export type CurtainMaterial = 'cotton' | 'velvet' | 'linen' | 'silk';

export type RoomKind = 'living' | 'bedroom' | 'bathroom';

export interface RoomDimensions {
  /** width along X (meters) */
  width: number;
  /** depth along Z (meters) */
  depth: number;
  /** height along Y (meters) */
  height: number;
}

export interface WallConfig {
  color: string;
  material: WallMaterial;
}

export interface FloorConfig {
  color: string;
  material: FloorMaterial;
}

export interface CurtainConfig {
  enabled: boolean;
  color: string;
  material: CurtainMaterial;
  /** 0..1 how far curtains are drawn open */
  open: number;
}

export interface BathroomConfig {
  enabled: boolean;
  wallColor: string;
  wallMaterial: WallMaterial;
  floorColor: string;
  floorMaterial: FloorMaterial;
  hasToilet: boolean;
  hasSink: boolean;
  hasBathtub: boolean;
  hasShower: boolean;
  hasMirror: boolean;
}

export interface FurnitureItem {
  id: string;
  /** key into the furniture catalog */
  type: FurnitureType;
  position: Vec3;
  /** rotation around Y axis, radians */
  rotationY: number;
  /** uniform scale multiplier */
  scale: number;
  /**
   * TASK038: independent vertical (height) multiplier, applied on top of
   * the uniform scale (effective height = catalog height × scale ×
   * heightScale). Optional for backward compatibility — absent means 1.
   * Clamped to 0.5–1.9 wherever it is written (Store + validation).
   */
  heightScale?: number;
  /** optional per-item color override */
  color?: string;
}

export type FurnitureType =
  | 'sofa'
  | 'armchair'
  | 'coffeeTable'
  | 'diningTable'
  | 'diningChair'
  | 'bed'
  | 'nightstand'
  | 'wardrobe'
  | 'bookshelf'
  | 'tvStand'
  | 'tv'
  | 'rug'
  | 'floorLamp'
  | 'plant'
  | 'pouf'
  | 'chandelier'
  | 'toilet'
  | 'sink'
  | 'bathtub'
  | 'mirror';

export type LightingPresetId =
  | 'morning'
  | 'noon'
  | 'evening'
  | 'night'
  | 'warm'
  | 'cool';

export interface LightingPreset {
  id: LightingPresetId;
  name: string;
  /** ambient light intensity */
  ambient: number;
  /** hemisphere sky light intensity */
  hemi: number;
  /** key directional light intensity */
  key: number;
  /** accent fill light intensity */
  fill: number;
  /** overall warm/cool tint applied to lights (hex) */
  tint: string;
  /** background / fog color (hex) */
  background: string;
}

export interface RoomoraProject {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  kind: RoomKind;
  dimensions: RoomDimensions;
  wall: WallConfig;
  floor: FloorConfig;
  curtain: CurtainConfig;
  bathroom: BathroomConfig;
  lighting: LightingPresetId;
  furniture: FurnitureItem[];
}

// ---------------------------------------------------------------------------
// Canonical aliases (Task 001 shared contracts — see src/shared/contracts.ts)
// Existing `*Config` names remain valid; new code should prefer these names.
// ---------------------------------------------------------------------------

/** Canonical name for a wall configuration. Alias of WallConfig. */
export type Wall = WallConfig;
/** Canonical name for a floor configuration. Alias of FloorConfig. */
export type Floor = FloorConfig;
/** Canonical name for a curtain configuration. Alias of CurtainConfig. */
export type Curtain = CurtainConfig;
/** Canonical name for the bathroom configuration. Alias of BathroomConfig. */
export type Bathroom = BathroomConfig;
/** Canonical name for a full design. Alias of RoomoraProject. */
export type DesignProject = RoomoraProject;
/** Canonical name for a lighting preset definition. Alias of LightingPreset. */
export type Lighting = LightingPreset;
