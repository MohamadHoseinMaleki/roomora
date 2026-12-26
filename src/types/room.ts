/**
 * Roomora — Shared types (PROPOSED contract, see docs/SHARED-CONTRACTS.md)
 * Coordinate system: meters. Origin at floor centre. X = width, Z = depth, Y = up.
 * Floor surface is y = 0. The inside faces of the walls align with the floor edges,
 * so the clear interior size is exactly width × depth × height.
 */

export type RoomPresetId = '3x4' | '4x4' | '4x5' | '5x6';

export interface RoomDimensions {
  /** metres, along X */
  width: number;
  /** metres, along Z */
  depth: number;
  /** metres, along Y */
  height: number;
}

export type FloorMaterialType = 'wood' | 'tile' | 'carpet' | 'stone';

export type WallMaterialType = 'painted' | 'plaster' | 'tile' | 'woodPanel';

/**
 * Wall visibility modes for interior inspection:
 * - `all`: every wall is rendered.
 * - `open`: the two camera-facing walls (front/right) are hidden so the
 *   interior can be inspected directly; back/left walls remain as context.
 * - `none`: no walls are rendered (floor, ceiling and furniture only).
 */
export type WallVisibilityMode = 'all' | 'open' | 'none';

export type WallId = 'back' | 'front' | 'left' | 'right';

export type LightingPresetId = 'day' | 'sunset' | 'night';

/** Direct-manipulation gizmo mode used by the furniture layer. */
export type TransformMode = 'translate' | 'rotate';

export interface RoomMaterials {
  wallColor: string;
  wallMaterial: WallMaterialType;
  floorColor: string;
  floorMaterial: FloorMaterialType;
  wallRoughness: number; // 0..1
  floorRoughness: number; // 0..1
  ceilingVisible: boolean;
  ceilingColor: string;
}

export type FurnitureType =
  | 'sofa'
  | 'armchair'
  | 'coffeeTable'
  | 'diningTable'
  | 'bed'
  | 'bookshelf'
  | 'tvStand'
  | 'plant'
  | 'floorLamp'
  | 'rug'
  | 'chair'
  | 'desk';

export interface FurnitureItemState {
  id: string;
  type: FurnitureType;
  /** centre position in metres, y is base height (0 for floor items) */
  position: [number, number, number];
  /** radians around Y */
  rotationY: number;
  color: string;
}

/** Placement fields a caller may override when adding furniture. */
export type FurniturePlacement = Partial<Omit<FurnitureItemState, 'id' | 'type'>>;

export interface FurnitureFootprint {
  width: number; // X extent in metres (unrotated)
  depth: number; // Z extent in metres (unrotated)
  height: number;
}

export interface RoomProject {
  version: 1;
  presetId: RoomPresetId;
  dimensions: RoomDimensions;
  materials: RoomMaterials;
  /** How the walls are shown; serialised with the project. */
  wallVisibility: WallVisibilityMode;
  lighting: LightingPresetId;
  furniture: FurnitureItemState[];
}

export interface RoomStore extends RoomProject {
  selectedFurnitureId: string | null;
  /** Active direct-manipulation mode (editor state, not serialised). */
  transformMode: TransformMode;
  /** increments to request a camera reset */
  cameraResetCounter: number;
  /** increments to request an image export */
  exportCounter: number;
  lastSavedAt: string | null;

  setPreset: (id: RoomPresetId) => void;
  setDimensions: (patch: Partial<RoomDimensions>) => void;
  setMaterials: (patch: Partial<RoomMaterials>) => void;
  setWallVisibility: (mode: WallVisibilityMode) => void;
  setLighting: (preset: LightingPresetId) => void;

  /** Adds an item (clamped inside the room) and returns its generated id. */
  addFurniture: (type: FurnitureType, placement?: FurniturePlacement) => string;
  removeFurniture: (id: string) => void;
  updateFurniture: (id: string, patch: Partial<FurnitureItemState>) => void;
  selectFurniture: (id: string | null) => void;
  clearFurniture: () => void;
  setTransformMode: (mode: TransformMode) => void;

  requestCameraReset: () => void;
  requestExport: () => void;

  /** Returns a plain serialisable snapshot of the current project. */
  getProject: () => RoomProject;
  /** Replaces the project after normalisation/clamping. Returns success. */
  replaceProject: (project: RoomProject) => boolean;
  saveProject: () => void;
  loadProject: () => boolean;
  resetProject: () => void;
}
