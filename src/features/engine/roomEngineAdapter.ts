import type { StoreApi } from 'zustand';
import type {
  FurnitureItemState,
  FurniturePlacement,
  FurnitureType,
  LightingPresetId,
  RoomDimensions,
  RoomMaterials,
  RoomPresetId,
  RoomProject,
  RoomStore,
  TransformMode,
  WallVisibilityMode,
} from '../../types/room';
import { clampPositionToRoom } from '../room/clampPosition';
import { ROOM_PRESETS } from '../room/presets';
import { normalizeRoomProject } from '../room/project';
import { useRoomStore } from '../../store/roomStore';

export interface RoomEngineSnapshot {
  project: RoomProject;
  selectedFurnitureId: string | null;
  transformMode: TransformMode;
  cameraResetCounter: number;
  exportCounter: number;
  lastSavedAt: string | null;
}

/**
 * Stable API between the 3D engine (Canvas/components) and the app's main
 * Zustand store. The engine components talk to the store directly for
 * reactive rendering; everything the rest of the app needs to *command*
 * the engine goes through this adapter, so a future store shape change only
 * touches this file.
 */
export interface RoomEngineAdapter {
  /** Plain serialisable project snapshot (safe to mutate by the caller). */
  getProject: () => RoomProject;
  getSnapshot: () => RoomEngineSnapshot;
  /** Subscribe to any store change; returns an unsubscribe function. */
  subscribe: (listener: () => void) => () => void;

  setPreset: (id: RoomPresetId) => void;
  setDimensions: (patch: Partial<RoomDimensions>) => void;
  setMaterials: (patch: Partial<RoomMaterials>) => void;
  setWallVisibility: (mode: WallVisibilityMode) => void;
  /** Convenience: hide every wall (`none`). */
  hideWalls: () => void;
  /** Convenience: show every wall (`all`). */
  showWalls: () => void;
  /** Convenience: hide the camera-facing walls (`open`). */
  openInteriorView: () => void;
  setCeilingVisible: (visible: boolean) => void;
  setLighting: (preset: LightingPresetId) => void;

  /**
   * Adds furniture (placement optional, always clamped into the room) and
   * returns the new item id, or null if the store did not add anything.
   */
  addFurniture: (type: FurnitureType, placement?: FurniturePlacement) => string | null;
  duplicateFurniture: (id: string) => string | null;
  moveFurniture: (id: string, position: [number, number, number]) => void;
  rotateFurniture: (id: string, rotationY: number) => void;
  updateFurniture: (id: string, patch: Partial<FurnitureItemState>) => void;
  removeFurniture: (id: string) => void;
  selectFurniture: (id: string | null) => void;
  setTransformMode: (mode: TransformMode) => void;

  resetCamera: () => void;
  exportImage: () => void;

  saveProject: () => void;
  /** Loads the locally saved project. Returns success. */
  loadProject: () => boolean;
  /**
   * Replaces the whole project from untrusted/legacy data (e.g. a payload
   * from another agent or an older save version). Missing/invalid fields
   * are normalised. Returns success.
   */
  replaceProject: (project: unknown) => boolean;
  resetProject: () => void;
}

type RoomStoreApi = Pick<StoreApi<RoomStore>, 'getState' | 'setState' | 'subscribe'>;

/**
 * Creates an adapter over any Zustand store implementing `RoomStore`.
 * Defaults to the built-in Roomora store (`useRoomStore`); pass the app's
 * main store instead once it exists — no engine component changes needed.
 */
export function createRoomEngineAdapter(
  storeApi: RoomStoreApi = useRoomStore as unknown as RoomStoreApi,
): RoomEngineAdapter {
  const getState = () => storeApi.getState();

  const getProject = (): RoomProject => {
    const s = getState();
    return {
      version: 1,
      presetId: s.presetId,
      dimensions: { ...s.dimensions },
      materials: { ...s.materials },
      wallVisibility: s.wallVisibility,
      lighting: s.lighting,
      furniture: s.furniture.map((item) => ({
        ...item,
        position: [...item.position] as [number, number, number],
      })),
    };
  };

  const findItem = (id: string) =>
    getState().furniture.find((item) => item.id === id) ?? null;

  const clampPatch = (
    id: string,
    patch: Partial<FurnitureItemState>,
  ): Partial<FurnitureItemState> | null => {
    const state = getState();
    const item = state.furniture.find((f) => f.id === id);
    if (!item) return null;
    const merged: FurnitureItemState = { ...item, ...patch, id: item.id };
    return {
      ...patch,
      position: clampPositionToRoom(
        merged.position,
        merged.rotationY,
        merged.type,
        state.dimensions,
      ),
    };
  };

  const updateFurniture = (id: string, patch: Partial<FurnitureItemState>) => {
    const clamped = clampPatch(id, patch);
    if (!clamped) return;
    getState().updateFurniture(id, clamped);
  };

  const addFurniture = (
    type: FurnitureType,
    placement?: FurniturePlacement,
  ): string | null => {
    const beforeIds = new Set(getState().furniture.map((item) => item.id));
    const result = getState().addFurniture(type, placement) as unknown;

    let id: string | null = null;
    if (typeof result === 'string' && result) {
      id = result;
    } else {
      const state = getState();
      const selectedId = state.selectedFurnitureId;
      if (selectedId && !beforeIds.has(selectedId)) id = selectedId;
      else {
        const added = state.furniture.find((item) => !beforeIds.has(item.id));
        id = added?.id ?? null;
      }
    }
    if (!id) return null;

    // If the underlying store ignored the placement (e.g. an older main-store
    // shape), apply it now through the clamping update path.
    if (placement && Object.keys(placement).length > 0) {
      updateFurniture(id, placement);
    }
    return id;
  };

  const adapter: RoomEngineAdapter = {
    getProject,
    getSnapshot: () => {
      const s = getState();
      return {
        project: getProject(),
        selectedFurnitureId: s.selectedFurnitureId,
        transformMode: s.transformMode,
        cameraResetCounter: s.cameraResetCounter,
        exportCounter: s.exportCounter,
        lastSavedAt: s.lastSavedAt,
      };
    },
    subscribe: (listener) => storeApi.subscribe(() => listener()),

    setPreset: (id) => {
      if (!ROOM_PRESETS.some((preset) => preset.id === id)) return;
      getState().setPreset(id);
    },
    setDimensions: (patch) => getState().setDimensions(patch),
    setMaterials: (patch) => getState().setMaterials(patch),
    setWallVisibility: (mode) => getState().setWallVisibility(mode),
    hideWalls: () => getState().setWallVisibility('none'),
    showWalls: () => getState().setWallVisibility('all'),
    openInteriorView: () => getState().setWallVisibility('open'),
    setCeilingVisible: (visible) => getState().setMaterials({ ceilingVisible: visible }),
    setLighting: (preset) => getState().setLighting(preset),

    addFurniture,
    duplicateFurniture: (id) => {
      const item = findItem(id);
      if (!item) return null;
      return addFurniture(item.type, {
        position: [item.position[0] + 0.25, item.position[1], item.position[2] + 0.25],
        rotationY: item.rotationY,
        color: item.color,
      });
    },
    moveFurniture: (id, position) => updateFurniture(id, { position }),
    rotateFurniture: (id, rotationY) => updateFurniture(id, { rotationY }),
    updateFurniture,
    removeFurniture: (id) => getState().removeFurniture(id),
    selectFurniture: (id) => {
      if (id !== null && !findItem(id)) {
        getState().selectFurniture(null);
        return;
      }
      getState().selectFurniture(id);
    },
    setTransformMode: (mode) => getState().setTransformMode(mode),

    resetCamera: () => getState().requestCameraReset(),
    exportImage: () => getState().requestExport(),

    saveProject: () => getState().saveProject(),
    loadProject: () => getState().loadProject(),
    replaceProject: (project) => {
      const normalized = normalizeRoomProject(project);
      if (!normalized) return false;
      const state = getState();
      if (typeof state.replaceProject === 'function') {
        return state.replaceProject(normalized);
      }
      storeApi.setState({ ...normalized, selectedFurnitureId: null });
      return true;
    },
    resetProject: () => getState().resetProject(),
  };

  return adapter;
}

/** Shared adapter bound to the built-in store, for non-React callers. */
export const roomEngine: RoomEngineAdapter = createRoomEngineAdapter();
