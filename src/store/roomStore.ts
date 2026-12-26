import { create } from 'zustand';
import type { FurnitureItemState, FurnitureType, RoomProject, RoomStore } from '../types/room';
import { DEFAULT_PRESET, clampDimensions } from '../features/room/presets';
import { defaultFurnitureFor } from '../features/room/furnitureCatalog';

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
    materials: {
      wallColor: '#f2e8dc',
      floorColor: '#c9a876',
      floorMaterial: 'wood',
      wallRoughness: 0.9,
      floorRoughness: 0.6,
      ceilingVisible: true,
      ceilingColor: '#ffffff',
    },
    lighting: 'day',
    furniture: initialFurniture,
  };
}

export const useRoomStore = create<RoomStore>((set, get) => ({
  ...initialProject(),
  selectedFurnitureId: null,
  cameraResetCounter: 0,
  exportCounter: 0,
  lastSavedAt: null,

  setPreset: (id) => {
    const preset = { '3x4': [3, 4, 2.8], '4x4': [4, 4, 2.9], '4x5': [4, 5, 3.0], '5x6': [5, 6, 3.2] }[id];
    set({
      presetId: id,
      dimensions: { width: preset[0], depth: preset[1], height: preset[2] },
    });
  },

  setDimensions: (patch) =>
    set((s) => ({ dimensions: clampDimensions({ ...s.dimensions, ...patch }) })),

  setMaterials: (patch) => set((s) => ({ materials: { ...s.materials, ...patch } })),

  setLighting: (lighting) => set({ lighting }),

  addFurniture: (type: FurnitureType) => {
    const item = defaultFurnitureFor(type, get().furniture.length);
    set((s) => ({ furniture: [...s.furniture, item], selectedFurnitureId: item.id }));
  },

  removeFurniture: (id) =>
    set((s) => ({
      furniture: s.furniture.filter((f) => f.id !== id),
      selectedFurnitureId: s.selectedFurnitureId === id ? null : s.selectedFurnitureId,
    })),

  updateFurniture: (id, patch) =>
    set((s) => ({
      furniture: s.furniture.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    })),

  selectFurniture: (id) => set({ selectedFurnitureId: id }),

  clearFurniture: () => set({ furniture: [], selectedFurnitureId: null }),

  requestCameraReset: () => set((s) => ({ cameraResetCounter: s.cameraResetCounter + 1 })),
  requestExport: () => set((s) => ({ exportCounter: s.exportCounter + 1 })),

  saveProject: () => {
    const s = get();
    const project: RoomProject = {
      version: 1,
      presetId: s.presetId,
      dimensions: s.dimensions,
      materials: s.materials,
      lighting: s.lighting,
      furniture: s.furniture,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
      set({ lastSavedAt: new Date().toISOString() });
    } catch {
      /* storage unavailable (private mode) — non-fatal */
    }
  },

  loadProject: () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw) as RoomProject;
      if (parsed.version !== 1 || !parsed.dimensions || !Array.isArray(parsed.furniture)) return false;
      set({ ...parsed, dimensions: clampDimensions(parsed.dimensions), selectedFurnitureId: null });
      return true;
    } catch {
      return false;
    }
  },

  resetProject: () => set({ ...initialProject(), selectedFurnitureId: null }),
}));
