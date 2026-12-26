import type { ComponentType } from 'react';

/**
 * Core Roomora UI & Integration Contracts
 * ---------------------------------------------------------------------------
 * These types are intentionally engine-agnostic so the 3D team (Three.js/R3F)
 * and MHM's integration layer can plug in a real `RoomScene` component and
 * map this contract onto the shared Zustand store without rewriting UI panels.
 */

export type AppView = 'home' | 'editor';

export type EditorTabId =
  | 'room'
  | 'materials'
  | 'curtains'
  | 'furniture'
  | 'lighting'
  | 'bathroom';

export type EditorMode = 'room' | 'bathroom';

export type ViewportMode = 'schematic' | 'scene3d';

export type ViewportStatus = 'idle' | 'loading' | 'ready' | 'error';

export type CurtainStyle =
  | 'sheer_linen'
  | 'double_layer'
  | 'pleated_velvet'
  | 'roman_blind';

export type CurtainLengthStyle = 'floor' | 'sill';

export interface CurtainConfig {
  enabled: boolean;
  colorId: string;
  style: CurtainStyle;
  /** 0 = fully closed, 100 = fully open. */
  openPercent: number;
  lengthStyle: CurtainLengthStyle;
}

export type RoomCategory =
  | 'living'
  | 'bedroom'
  | 'dining'
  | 'kitchen'
  | 'bathroom'
  | 'office';

export interface RoomDimensions {
  /** Width along the X axis (meters). */
  width: number;
  /** Length / depth along the Z axis (meters). */
  length: number;
  /** Ceiling height along the Y axis (meters). */
  height: number;
}

export interface RoomPreset {
  id: string;
  name: string;
  subtitle: string;
  category: RoomCategory;
  styleTag: string;
  dimensions: RoomDimensions;
  defaultMaterials: MaterialConfig;
  defaultLightingId: string;
  defaultFurniture: Omit<PlacedFurnitureItem, 'instanceId'>[];
  accentColor: string;
  floorPreviewColor: string;
  wallPreviewColor: string;
}

export type WallFinishType =
  | 'matte_plaster'
  | 'silk_paint'
  | 'microcement'
  | 'wallpaper_linen'
  | 'brick_accent'
  | 'wood_slat';

export type FloorMaterialType =
  | 'oak_parquet'
  | 'walnut_parquet'
  | 'travertine_ceramic'
  | 'marble_white'
  | 'terrazzo'
  | 'woven_carpet'
  | 'concrete_polish';

export interface ColorOption {
  id: string;
  name: string;
  hex: string;
  undertone?: string;
}

export interface WallFinishOption {
  id: WallFinishType;
  name: string;
  description: string;
  sheenLabel: string;
  textureStyle: 'smooth' | 'subtle-grain' | 'vertical-lines' | 'brick' | 'linen' | 'plaster';
}

export interface FloorMaterialOption {
  id: FloorMaterialType;
  name: string;
  description: string;
  color: string;
  secondaryColor: string;
  pattern: 'planks' | 'tiles' | 'marble' | 'speckle' | 'woven' | 'smooth';
  roughnessHint: 'مات' | 'نیمه‌مات' | 'براق';
}

export interface MaterialConfig {
  wallColorId: string;
  wallFinishId: WallFinishType;
  floorMaterialId: FloorMaterialType;
  curtainColorId: string;
}

export type FurnitureCategory =
  | 'sofa'
  | 'bed'
  | 'table'
  | 'chair'
  | 'wardrobe'
  | 'decor';

export interface FurnitureCatalogItem {
  id: string;
  name: string;
  category: FurnitureCategory;
  description: string;
  style: string;
  /** Footprint width in meters (X). */
  width: number;
  /** Footprint depth in meters (Z). */
  depth: number;
  /** Height in meters (Y) — useful for 3D engine GLB scaling. */
  height: number;
  /** Optional relative GLTF/GLB asset key for the 3D agent. */
  assetKey: string;
  defaultColor: string;
  colorOptions: string[];
  shapeHint:
    | 'sofa'
    | 'armchair'
    | 'bed'
    | 'table-rect'
    | 'table-round'
    | 'chair'
    | 'wardrobe'
    | 'rug'
    | 'plant'
    | 'lamp'
    | 'mirror'
    | 'bookshelf'
    | 'art';
  /** Suggested visual swatch / accent for cards. */
  priceLabel?: string;
}

export interface PlacedFurnitureItem {
  instanceId: string;
  catalogId: string;
  label: string;
  /** Center position X in meters relative to room center (range: -width/2 .. +width/2). */
  x: number;
  /** Center position Z in meters relative to room center (range: -length/2 .. +length/2). */
  z: number;
  /** Y-axis rotation in degrees (0..359). */
  rotation: number;
  color: string;
  /** Optional visual override for future 3D props (0.7 .. 1.4). */
  scale?: number;
  /** Prevents accidental dragging inside schematic/3D viewport. */
  locked?: boolean;
}

export interface LightingPreset {
  id: string;
  name: string;
  description: string;
  timeLabel: string;
  /** Kelvin temperature hint for the 3D engine. */
  colorTemperatureK: number;
  defaultIntensity: number;
  defaultWarmth: number;
  ambientHex: string;
  tintOverlay: string;
}

export interface LightingConfig {
  presetId: string;
  /** 0.3 to 1.4 multiplier. */
  intensity: number;
  /** 0 (cool) to 100 (warm). */
  warmth: number;
  /** Toggle ambient accent lamps / indirect strip light. */
  accentLightsEnabled: boolean;
}

export type BathroomShowerType = 'walk_in_glass' | 'framed_cabin' | 'bathtub_combo';
export type BathroomMirrorShape = 'arch' | 'round' | 'rectangular';
export type BathroomFixtureFinish = 'brushed_brass' | 'matte_black' | 'chrome' | 'gunmetal';

export interface BathroomConfig {
  wallTileId: string;
  floorTileId: string;
  vanityFinishId: string;
  fixtureFinish: BathroomFixtureFinish;
  showerType: BathroomShowerType;
  mirrorShape: BathroomMirrorShape;
  ledMirror: boolean;
  heatedFloor: boolean;
}

export interface BathroomOption {
  id: string;
  name: string;
  color: string;
  secondaryColor?: string;
  subtitle?: string;
}

export interface ProjectSnapshot {
  id: string;
  name: string;
  updatedAt: string;
  editorMode: EditorMode;
  presetId: string;
  dimensions: RoomDimensions;
  materials: MaterialConfig;
  curtain: CurtainConfig;
  lighting: LightingConfig;
  furniture: PlacedFurnitureItem[];
  bathroom: BathroomConfig;
}

export interface ConfirmDialogConfig {
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary';
  onConfirm: () => void;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'warning' | 'danger';
}

/**
 * Contract that Mostafa's Three.js / React Three Fiber `RoomScene` component
 * must implement to mount inside `ViewportHost`.
 */
export interface RoomSceneSlotProps {
  editorMode: EditorMode;
  dimensions: RoomDimensions;
  materials: MaterialConfig;
  curtain: CurtainConfig;
  lighting: LightingConfig;
  furniture: PlacedFurnitureItem[];
  bathroom: BathroomConfig;
  selectedFurnitureId: string | null;
  onSelectFurniture: (instanceId: string | null) => void;
  onMoveFurniture: (instanceId: string, x: number, z: number) => void;
  onRotateFurniture: (instanceId: string, rotationDeg: number) => void;
  onSceneReady?: () => void;
  onSceneError?: (message: string) => void;
}

export type RoomSceneComponent = ComponentType<RoomSceneSlotProps>;

export type ViewportExportHandler = () => Promise<string | Blob>;

export interface EditorIntegrationProps {
  /** Optional real Three.js / R3F scene component plugged in by the 3D engine agent. */
  roomSceneComponent?: RoomSceneComponent;
  /** Optional custom capture handler (e.g. WebGL canvas.toDataURL) for PNG exports. */
  exportViewportHandler?: ViewportExportHandler;
  /** Optional flag indicating the 3D engine is still initializing assets/GLB models. */
  isSceneLoading?: boolean;
  /** Optional error message surfaced if the 3D engine fails to initialize. */
  sceneError?: string | null;
}

/**
 * Serialized history slice used by Undo / Redo.
 */
export interface DesignHistoryState {
  editorMode: EditorMode;
  presetId: string;
  dimensions: RoomDimensions;
  materials: MaterialConfig;
  curtain: CurtainConfig;
  lighting: LightingConfig;
  furniture: PlacedFurnitureItem[];
  bathroom: BathroomConfig;
}
