/**
 * Roomora — Shared types (PROPOSED contract, see docs/SHARED-CONTRACTS.md)
 * Coordinate system: meters. Origin at floor centre. X = width, Z = depth, Y = up.
 * Floor surface is y = 0.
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

export type LightingPresetId = 'day' | 'sunset' | 'night';

export interface RoomMaterials {
  wallColor: string;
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
  lighting: LightingPresetId;
  furniture: FurnitureItemState[];
}

export interface RoomStore extends RoomProject {
  selectedFurnitureId: string | null;
  /** increments to request a camera reset */
  cameraResetCounter: number;
  /** increments to request an image export */
  exportCounter: number;
  lastSavedAt: string | null;

  setPreset: (id: RoomPresetId) => void;
  setDimensions: (patch: Partial<RoomDimensions>) => void;
  setMaterials: (patch: Partial<RoomMaterials>) => void;
  setLighting: (preset: LightingPresetId) => void;

  addFurniture: (type: FurnitureType) => void;
  removeFurniture: (id: string) => void;
  updateFurniture: (id: string, patch: Partial<FurnitureItemState>) => void;
  selectFurniture: (id: string | null) => void;
  clearFurniture: () => void;

  requestCameraReset: () => void;
  requestExport: () => void;

  saveProject: () => void;
  loadProject: () => boolean;
  resetProject: () => void;
}
