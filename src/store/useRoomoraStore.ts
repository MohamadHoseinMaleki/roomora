import { create } from 'zustand';
import type {
  BathroomConfig,
  CurtainConfig,
  FloorConfig,
  FurnitureItem,
  FurnitureType,
  LightingPresetId,
  RoomDimensions,
  RoomKind,
  RoomoraProject,
  WallConfig,
} from './types';
import { FURNITURE } from '@/data/furniture';
import { makePresetItems, ROOM_PRESETS, type RoomPreset } from '@/data/presets';
import { clamp, uid } from '@/lib/utils';

const STORAGE_KEY = 'roomora-project-v1';

export type TransformMode = 'translate' | 'rotate' | 'scale';

export const DIM_LIMITS = {
  width: [2.5, 9] as const,
  depth: [2.5, 9] as const,
  height: [2.4, 4] as const,
};

const DEFAULT_BATHROOM: BathroomConfig = {
  enabled: false,
  wallColor: '#e2e8f0',
  wallMaterial: 'tile',
  floorColor: '#d8dee9',
  floorMaterial: 'tile',
  hasToilet: true,
  hasSink: true,
  hasBathtub: true,
  hasShower: false,
  hasMirror: true,
};

export function defaultProject(): RoomoraProject {
  const now = Date.now();
  const preset = ROOM_PRESETS[0];
  return {
    id: uid(),
    name: 'پذیرایی رومورا',
    createdAt: now,
    updatedAt: now,
    kind: 'living',
    dimensions: { width: preset.width, depth: preset.depth, height: preset.height },
    wall: { color: '#f5f0e6', material: 'wallpaper' },
    floor: { color: '#a06a3c', material: 'parquet' },
    curtain: { enabled: true, color: '#e7d3b1', material: 'linen', open: 0.55 },
    bathroom: { ...DEFAULT_BATHROOM },
    lighting: 'evening',
    furniture: makePresetItems(preset, uid),
  };
}

function loadInitialProject(): RoomoraProject {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProject();
    const parsed = JSON.parse(raw) as RoomoraProject;
    if (!parsed || !parsed.dimensions || !Array.isArray(parsed.furniture)) {
      return defaultProject();
    }
    return { ...defaultProject(), ...parsed, bathroom: { ...DEFAULT_BATHROOM, ...(parsed.bathroom ?? {}) } };
  } catch {
    return defaultProject();
  }
}

function clampItemInside(item: FurnitureItem, dims: RoomDimensions): FurnitureItem {
  const def = FURNITURE[item.type];
  const hx = (def.size[0] * item.scale) / 2;
  const hz = (def.size[2] * item.scale) / 2;
  // Rotation-aware margin: use diagonal half-extent for simplicity/safety.
  const m = Math.max(hx, hz) * 0.85;
  return {
    ...item,
    position: [
      clamp(item.position[0], -dims.width / 2 + m, dims.width / 2 - m),
      Math.max(0, item.position[1]),
      clamp(item.position[2], -dims.depth / 2 + m, dims.depth / 2 - m),
    ],
  };
}

interface RoomoraState {
  project: RoomoraProject;
  selectedId: string | null;
  transformMode: TransformMode;
  dragging: boolean;

  select: (id: string | null) => void;
  setTransformMode: (mode: TransformMode) => void;
  setDragging: (v: boolean) => void;

  setName: (name: string) => void;
  setKind: (kind: RoomKind) => void;
  setDimensions: (patch: Partial<RoomDimensions>) => void;
  setWall: (patch: Partial<WallConfig>) => void;
  setFloor: (patch: Partial<FloorConfig>) => void;
  setCurtain: (patch: Partial<CurtainConfig>) => void;
  setBathroom: (patch: Partial<BathroomConfig>) => void;
  setLighting: (id: LightingPresetId) => void;

  addFurniture: (type: FurnitureType) => void;
  updateItem: (id: string, patch: Partial<FurnitureItem>) => void;
  removeItem: (id: string) => void;
  duplicateItem: (id: string) => void;

  applyPreset: (preset: RoomPreset) => void;
  loadProject: (project: RoomoraProject) => void;
  resetProject: () => void;
}

export const useRoomoraStore = create<RoomoraState>((set, get) => {
  const touch = (project: RoomoraProject): RoomoraProject => ({
    ...project,
    updatedAt: Date.now(),
  });

  return {
    project: loadInitialProject(),
    selectedId: null,
    transformMode: 'translate',
    dragging: false,

    select: (id) => set({ selectedId: id }),
    setTransformMode: (mode) => set({ transformMode: mode }),
    setDragging: (v) => set({ dragging: v }),

    setName: (name) =>
      set((s) => ({ project: touch({ ...s.project, name }) })),

    setKind: (kind) =>
      set((s) => ({
        project: touch({
          ...s.project,
          kind,
          bathroom:
            kind === 'bathroom'
              ? { ...s.project.bathroom, enabled: true }
              : s.project.bathroom,
        }),
      })),

    setDimensions: (patch) =>
      set((s) => {
        const dimensions = {
          width: clamp(patch.width ?? s.project.dimensions.width, DIM_LIMITS.width[0], DIM_LIMITS.width[1]),
          depth: clamp(patch.depth ?? s.project.dimensions.depth, DIM_LIMITS.depth[0], DIM_LIMITS.depth[1]),
          height: clamp(patch.height ?? s.project.dimensions.height, DIM_LIMITS.height[0], DIM_LIMITS.height[1]),
        };
        return {
          project: touch({
            ...s.project,
            dimensions,
            furniture: s.project.furniture.map((it) => clampItemInside(it, dimensions)),
          }),
        };
      }),

    setWall: (patch) =>
      set((s) => ({ project: touch({ ...s.project, wall: { ...s.project.wall, ...patch } }) })),
    setFloor: (patch) =>
      set((s) => ({ project: touch({ ...s.project, floor: { ...s.project.floor, ...patch } }) })),
    setCurtain: (patch) =>
      set((s) => ({ project: touch({ ...s.project, curtain: { ...s.project.curtain, ...patch } }) })),
    setBathroom: (patch) =>
      set((s) => ({ project: touch({ ...s.project, bathroom: { ...s.project.bathroom, ...patch } }) })),
    setLighting: (id) =>
      set((s) => ({ project: touch({ ...s.project, lighting: id }) })),

    addFurniture: (type) => {
      const state = get();
      const { dimensions } = state.project;
      const count = state.project.furniture.length;
      // Spiral-ish placement near room centre so new items never stack exactly.
      const angle = count * 0.9;
      const radius = 0.35 * (1 + (count % 5));
      let y = 0;
      if (type === 'chandelier') y = dimensions.height - 1.05;
      else if (type === 'tv') y = 0.45;
      else if (type === 'mirror') y = 1.0;
      const item: FurnitureItem = {
        id: uid(),
        type,
        position: [
          clamp(Math.cos(angle) * radius, -dimensions.width / 2 + 0.5, dimensions.width / 2 - 0.5),
          y,
          clamp(Math.sin(angle) * radius + 0.3, -dimensions.depth / 2 + 0.5, dimensions.depth / 2 - 0.5),
        ],
        rotationY: 0,
        scale: 1,
      };
      set({
        selectedId: item.id,
        project: touch({
          ...state.project,
          furniture: [...state.project.furniture, clampItemInside(item, dimensions)],
        }),
      });
    },

    updateItem: (id, patch) =>
      set((s) => ({
        project: {
          ...s.project,
          furniture: s.project.furniture.map((it) =>
            it.id === id ? clampItemInside({ ...it, ...patch }, s.project.dimensions) : it,
          ),
        },
      })),

    removeItem: (id) =>
      set((s) => ({
        selectedId: s.selectedId === id ? null : s.selectedId,
        project: touch({
          ...s.project,
          furniture: s.project.furniture.filter((it) => it.id !== id),
        }),
      })),

    duplicateItem: (id) => {
      const src = get().project.furniture.find((it) => it.id === id);
      if (!src) return;
      const copy: FurnitureItem = {
        ...src,
        id: uid(),
        position: [src.position[0] + 0.35, src.position[1], src.position[2] + 0.35],
      };
      set((s) => ({
        selectedId: copy.id,
        project: touch({
          ...s.project,
          furniture: [...s.project.furniture, clampItemInside(copy, s.project.dimensions)],
        }),
      }));
    },

    applyPreset: (preset) =>
      set((s) => {
        const dimensions = { width: preset.width, depth: preset.depth, height: preset.height };
        const items = makePresetItems(preset, uid).map((it) => clampItemInside(it, dimensions));
        const kindDefaults: Pick<RoomoraProject, 'wall' | 'floor'> =
          preset.kind === 'bathroom'
            ? { wall: { material: 'tile', color: '#e2e8f0' }, floor: { material: 'tile', color: '#d8dee9' } }
            : preset.kind === 'bedroom'
              ? { wall: { material: 'paint', color: '#efe7d8' }, floor: { material: 'parquet', color: '#a06a3c' } }
              : { wall: { material: 'wallpaper', color: '#f5f0e6' }, floor: { material: 'parquet', color: '#a06a3c' } };
        return {
          selectedId: null,
          project: touch({
            ...s.project,
            ...kindDefaults,
            kind: preset.kind,
            dimensions,
            lighting: preset.lighting,
            bathroom:
              preset.kind === 'bathroom'
                ? { ...s.project.bathroom, enabled: true }
                : { ...s.project.bathroom, enabled: false },
            furniture: items,
          }),
        };
      }),

    loadProject: (project) =>
      set({
        selectedId: null,
        project: touch({
          ...defaultProject(),
          ...project,
          bathroom: { ...DEFAULT_BATHROOM, ...(project.bathroom ?? {}) },
        }),
      }),

    resetProject: () =>
      set({
        selectedId: null,
        project: defaultProject(),
      }),
  };
});

// Persist project to localStorage on every change (auto-save).
useRoomoraStore.subscribe((state) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.project));
  } catch {
    // storage may be unavailable (private mode) — ignore silently
  }
});
