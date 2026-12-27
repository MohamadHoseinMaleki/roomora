// ---------------------------------------------------------------------------
// Roomora — Shared Contracts (canonical, Task 001)
// ---------------------------------------------------------------------------
// Single source of truth for cross-agent TypeScript contracts.
//
// Rules:
//  - New code imports contracts from `@/shared/contracts`.
//  - `@/store/types` remains the implementation-origin module for the base
//    shapes (WallConfig, FloorConfig, ...); this file adds the canonical
//    names required by the shared architecture (Wall, Floor, DesignProject,
//    Room, Material, RoomPreset, ...) as aliases so nothing breaks.
//  - Changing any shape here is a BREAKING shared change: coordinate via
//    docs/SHARED-CONTRACTS.md and bump the project schema notes there.
//
// Coordinate system (all agents MUST follow):
//  - Units: meters everywhere (never cm/mm in state or scene code).
//  - Origin: room centre, at floor level (y = 0 is the floor surface).
//  - X: room width  (left/right when facing the back wall)
//  - Y: vertical height (up)
//  - Z: room depth  (back wall is at negative Z, camera/front at positive Z)
//  - rotationY: radians around Y. Furniture "front" faces +Z at rotation 0.
// ---------------------------------------------------------------------------

import type {
  Bathroom,
  Curtain,
  CurtainMaterial,
  DesignProject,
  Floor,
  FloorMaterial,
  FurnitureItem,
  FurnitureType,
  Lighting,
  LightingPreset,
  LightingPresetId,
  RoomDimensions,
  RoomKind,
  Vec3,
  Wall,
  WallMaterial,
} from '@/store/types';

export type {
  Bathroom,
  Curtain,
  CurtainMaterial,
  DesignProject,
  Floor,
  FloorMaterial,
  FurnitureItem,
  FurnitureType,
  Lighting,
  LightingPreset,
  LightingPresetId,
  RoomDimensions,
  RoomKind,
  Vec3,
  Wall,
  WallMaterial,
};

/** All lengths in metres. Room centre is the origin. See header note. */
export const COORDINATE_SYSTEM = {
  unit: 'meter',
  origin: 'room-center-floor',
  x: 'width',
  y: 'height',
  z: 'depth',
  backWallZ: 'negative',
} as const;

// ---------------------------------------------------------------------------
// Room — the room-configuration slice of a DesignProject
// ---------------------------------------------------------------------------

/**
 * Everything that describes the room itself (without project identity,
 * timestamps, or furniture). `DesignProject` = identity + `Room` + furniture.
 */
export interface Room {
  kind: RoomKind;
  dimensions: RoomDimensions;
  wall: Wall;
  floor: Floor;
  curtain: Curtain;
  bathroom: Bathroom;
  lighting: LightingPresetId;
}

// ---------------------------------------------------------------------------
// Material — generic material option (walls, floors, curtains, bathroom)
// ---------------------------------------------------------------------------

export type MaterialId = WallMaterial | FloorMaterial | CurtainMaterial;

/**
 * A selectable material option in the UI catalogues.
 * Concrete catalogues live in `src/data/materials.ts` and must satisfy this.
 */
export interface Material<TId extends string = MaterialId> {
  id: TId;
  /** Persian display label */
  label: string;
  roughness: number;
  metalness: number;
  /** default tint (hex) applied when this material is picked */
  defaultColor: string;
}

// ---------------------------------------------------------------------------
// RoomPreset — a named starting layout (Iranian-style presets)
// ---------------------------------------------------------------------------

export interface PresetFurniture {
  type: FurnitureType;
  position: Vec3;
  /** radians around Y; optional, defaults to 0 */
  rotationY?: number;
}

export interface RoomPreset {
  id: string;
  /** Persian display label */
  label: string;
  description: string;
  kind: RoomKind;
  width: number;
  depth: number;
  height: number;
  lighting: LightingPresetId;
  furniture: PresetFurniture[];
}

// ---------------------------------------------------------------------------
// Asset catalog contract (Task 009 — UI catalog ↔ 3D engine seam)
// ---------------------------------------------------------------------------
// Both the furniture UI (catalog grid) and the 3D engine (FurnitureModel)
// consume AssetCatalogEntry. The concrete catalogue lives in
// src/data/furniture.ts and is adapted by src/data/assetCatalogAdapter.ts
// (ASSET_CATALOG). Future GLB assets (e.g. the Kenney CC0 set harvested
// from the assets agents' branches) register here with kind:'gltf' + url —
// no UI or store changes needed. See docs/INTEGRATION-PLAN.md §5.
//
// Axis caution for adapters: our catalogue `FurnitureDef.size` is
// [width(X), height(Y), depth(Z)] metres. Other agents' SizeTuple orders
// differ ([width, depth, height] in agent-1's stack) — adapters MUST map
// by axis name, never copy tuple order blindly.
// ---------------------------------------------------------------------------

export type AssetCategory = 'seating' | 'tables' | 'storage' | 'sleep' | 'decor' | 'bath';

export interface AssetModelSource {
  kind: 'procedural' | 'gltf';
  /** required for kind:'gltf' — path served from public/ (e.g. '/models/sofa.glb') */
  url?: string;
  /** SPDX-style licence note for redistributed assets ('CC0-1.0 — Kenney') */
  license?: string;
  /** verbatim credit line when attribution is required (e.g. CC BY 4.0) */
  licenseAttribution?: string;
  /**
   * Which measured GLB bbox dimension the engine fits to the canonical
   * footprint (uniform scale; 'height' = Y, 'width' = X). Source data:
   * Task 012 catalog `fitBy`. Axis caution: that catalog's sizeMeters are
   * [width, depth, height] — never copy tuple order into our [W,H,D].
   */
  fitBy?: 'height' | 'width';
  /** GLB material names tinted with the item colour (others keep authored colour) */
  tintMaterials?: string[];
  /** extra Y rotation (radians) correcting the source model's forward axis */
  rotationOffsetY?: number;
}

export interface AssetCatalogEntry {
  id: FurnitureType;
  /** Persian display label */
  label: string;
  category: AssetCategory;
  /** footprint+height in metres: X=width, Y=height, Z=depth */
  footprint: { width: number; height: number; depth: number };
  defaultColor: string;
  /** y of the model origin above the floor (0 = sits on floor) */
  baseY: number;
  bathroomOnly?: boolean;
  model: AssetModelSource;
}

// ---------------------------------------------------------------------------
// Shared Zustand store interface
// ---------------------------------------------------------------------------

export type TransformMode = 'translate' | 'rotate' | 'scale';

/**
 * Viewport-only wall display mode (canonical in Task 013; implemented by
 * the Task 010 engine in `RoomShell`). Deliberately NOT part of the saved
 * DesignProject — it only changes what the 3D viewport draws.
 * - 'all': enclosed room (incl. front wall)
 * - 'open': dollhouse view (default) — back + left full, right pony wall
 * - 'none': floor + furniture only
 */
export type WallVisibilityMode = 'all' | 'open' | 'none';

/**
 * UI preview mode for future workspace shells (Task 011 ViewportHost).
 * Canonical store/scene stay 3D-only; this type exists so a future
 * schematic 2D preview can be added behind the same seam without a
 * contract break. Not wired to any runtime behaviour yet (Task 013).
 */
export type ViewportUiMode = 'schematic' | 'scene3d';

/**
 * The one shared store (`useRoomoraStore`). UI panels and the 3D scene
 * communicate ONLY through this interface — never through component props
 * drilling for project state, and never through direct scene mutation.
 *
 * Conventions:
 *  - Every project mutation goes through an action here and refreshes
 *    `project.updatedAt` (handled inside the store implementation).
 *  - Partial updates use `Partial<...>` patches (shallow merge).
 *  - Positions are clamped inside the room by the store, so scene code
 *    may send raw gizmo output without re-validating bounds.
 */
export interface RoomoraStore {
  project: DesignProject;
  selectedId: string | null;
  transformMode: TransformMode;
  dragging: boolean;

  // selection / interaction
  select: (id: string | null) => void;
  setTransformMode: (mode: TransformMode) => void;
  setDragging: (v: boolean) => void;

  // project + room configuration
  setName: (name: string) => void;
  setKind: (kind: RoomKind) => void;
  setDimensions: (patch: Partial<RoomDimensions>) => void;
  setWall: (patch: Partial<Wall>) => void;
  setFloor: (patch: Partial<Floor>) => void;
  setCurtain: (patch: Partial<Curtain>) => void;
  setBathroom: (patch: Partial<Bathroom>) => void;
  setLighting: (id: LightingPresetId) => void;

  // furniture
  addFurniture: (type: FurnitureType) => void;
  updateItem: (id: string, patch: Partial<FurnitureItem>) => void;
  removeItem: (id: string) => void;
  duplicateItem: (id: string) => void;

  // whole-project operations
  applyPreset: (preset: RoomPreset) => void;
  loadProject: (project: DesignProject) => void;
  resetProject: () => void;

  // multi-project library (S6 Commit B — additive; delegates to
  // src/store/persistence/projectLibrary. `project` above always holds the
  // ACTIVE library entry; these actions switch/create/copy/remove entries.
  // Task 033: open/create now return whether the change was durably
  // persisted — false means nothing changed (cache, store and storage are
  // all untouched) and the failure is reported via StorageStatus.)
  openProject: (id: string) => boolean;
  createProject: () => boolean;
  duplicateProject: (id: string) => boolean;
  deleteProject: (id: string) => boolean;
  renameProject: (id: string, name: string) => boolean;
}
