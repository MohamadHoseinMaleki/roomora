import { create } from 'zustand';
import type {
  FurnitureItemState,
  FurnitureType,
  RoomDimensions,
  RoomProject,
  RoomStore,
} from '../types/room';
import { clampPositionToRoom } from '../features/room/clampPosition';
import { defaultFurnitureFor } from '../features/room/furnitureCatalog';
import {
  DEFAULT_PRESET,
  clampDimensions,
  getRoomPreset,
} from '../features/room/presets';
import {
  DEFAULT_ROOM_MATERIALS,
  DEFAULT_WALL_VISIBILITY,
  normalizeRoomProject,
} from '../features/room/project';

const STORAGE_KEY = 'roomora-project-v1';

const initialFurniture: FurnitureItemState[] = [
  { id: 'sofa-1', type: 'sofa', position: [-0.6, 0, -1.2], rotationY: 0, color: '#7a8ba0' },
  { id: 'rug-1', type: 'rug', position: [-0.6, 0.01, -0.4], rotationY: 0, color: '#bc6c25' },
  { id: 'coffeeTable-1', type: 'coffeeTable', position: [-0.6, 0, -0.4], rotationY: 0, color: '#8a6a4a' },
  { id: 'tvStand-1', type: 'tvStand', position: [-0.6, 0, 1.6], rotationY: Math.PI, color: '#4a4a4a' },
  { id: 'floorLamp-1', type: 'floorLamp', position: [-1.7, 0, -1.6], rotationY: 0, color: '#e9c46a' },
  { id: 'plant-1', type: 'plant', position: [1.6, 0, -1.6], rotationY: 0, color: '#588157' },
  { id: 'bookshelf-1', type: 'bookshelf', position: [1.75, 0, 0.4], rotationY: -Math.PI / 2, color: '#7f5539' },
];

function initialProject(): RoomProject {
  return {
    version: 1,
    presetId: DEFAULT_PRESET.id,
    dimensions: { ...DEFAULT_PRESET.dimensions },
    materials: { ...DEFAULT_ROOM_MATERIALS },
    wallVisibility: DEFAULT_WALL_VISIBILITY,
    lighting: 'day',
    furniture: initialFurniture.map((item) => ({ ...item, position: [...item.position] as [number, number, number] })),
  };
}

/** Clamps every item's centre so its footprint stays inside the (new) room. */
function clampFurnitureForRoom(
  furniture: FurnitureItemState[],
  dimensions: RoomDimensions,
): FurnitureItemState[] {
  return furniture.map((item) => ({
    ...item,
    position: clampPositionToRoom(item.position, item.rotationY, item.type, dimensions),
  }));
}

function cloneProject(project: RoomProject): RoomProject {
  return {
    version: 1,
    presetId: project.presetId,
    dimensions: { ...project.dimensions },
    materials: { ...project.materials },
    wallVisibility: project.wallVisibility,
    lighting: project.lighting,
    furniture: project.furniture.map((item) => ({
      ...item,
      position: [...item.position] as [number, number, number],
    })),
  };
}

export const useRoomStore = create<RoomStore>((set, get) => ({
  ...initialProject(),
  selectedFurnitureId: null,
  transformMode: 'translate',
  cameraResetCounter: 0,
  exportCounter: 0,
  lastSavedAt: null,

  setPreset: (id) => {
    const preset = getRoomPreset(id);
    set((s) => ({
      presetId: preset.id,
      dimensions: { ...preset.dimensions },
      furniture: clampFurnitureForRoom(s.furniture, preset.dimensions),
    }));
  },

  setDimensions: (patch) =>
    set((s) => {
      const dimensions = clampDimensions({ ...s.dimensions, ...patch });
      return {
        dimensions,
        furniture: clampFurnitureForRoom(s.furniture, dimensions),
      };
    }),

  setMaterials: (patch) => set((s) => ({ materials: { ...s.materials, ...patch } })),

  setWallVisibility: (mode) => set({ wallVisibility: mode }),

  setLighting: (lighting) => set({ lighting }),

  addFurniture: (type, placement) => {
    const { dimensions } = get();
    const base = defaultFurnitureFor(type, get().furniture.length);
    const item: FurnitureItemState = {
      ...base,
      ...placement,
      id: base.id,
      type,
    };
    item.position = clampPositionToRoom(
      item.position,
      item.rotationY,
      type,
      dimensions,
    );
    set((s) => ({
      furniture: [...s.furniture, item],
      selectedFurnitureId: item.id,
    }));
    return item.id;
  },

  removeFurniture: (id) =>
    set((s) => ({
      furniture: s.furniture.filter((f) => f.id !== id),
      selectedFurnitureId: s.selectedFurnitureId === id ? null : s.selectedFurnitureId,
    })),

  updateFurniture: (id, patch) =>
    set((s) => ({
      furniture: s.furniture.map((f) => {
        if (f.id !== id) return f;
        const merged: FurnitureItemState = { ...f, ...patch, id: f.id };
        merged.position = clampPositionToRoom(
          merged.position,
          merged.rotationY,
          merged.type,
          s.dimensions,
        );
        return merged;
      }),
    })),

  selectFurniture: (id) => set({ selectedFurnitureId: id }),

  clearFurniture: () => set({ furniture: [], selectedFurnitureId: null }),

  setTransformMode: (mode) => set({ transformMode: mode }),

  requestCameraReset: () => set((s) => ({ cameraResetCounter: s.cameraResetCounter + 1 })),
  requestExport: () => set((s) => ({ exportCounter: s.exportCounter + 1 })),

  getProject: () => cloneProject(get()),

  replaceProject: (project) => {
    const normalized = normalizeRoomProject(project);
    if (!normalized) return false;
    set({ ...normalized, selectedFurnitureId: null });
    return true;
  },

  saveProject: () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(get().getProject()));
      set({ lastSavedAt: new Date().toISOString() });
    } catch {
      /* storage unavailable (private mode) — non-fatal */
    }
  },

  loadProject: () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const normalized = normalizeRoomProject(JSON.parse(raw) as unknown);
      if (!normalized) return false;
      set({ ...normalized, selectedFurnitureId: null });
      return true;
    } catch {
      return false;
    }
  },

  resetProject: () => {
    const transformMode = get().transformMode;
    set({ ...initialProject(), selectedFurnitureId: null, transformMode });
  },
}));
