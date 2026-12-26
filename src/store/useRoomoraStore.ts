import { create } from 'zustand';
import type {
  AppView,
  BathroomConfig,
  ConfirmDialogConfig,
  CurtainConfig,
  DesignHistoryState,
  EditorMode,
  EditorTabId,
  LightingConfig,
  MaterialConfig,
  PlacedFurnitureItem,
  ProjectSnapshot,
  RoomDimensions,
  ToastMessage,
  ViewportMode,
} from '../contracts';
import {
  DEFAULT_BATHROOM_CONFIG,
  DEFAULT_CURTAIN_CONFIG,
  LIGHTING_PRESETS,
  ROOM_PRESETS,
  getCatalogItem,
} from '../data';
import { clamp } from '../utils/format';

const STORAGE_KEY = 'roomora_projects_v1';
const MAX_HISTORY = 30;

function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36)}`;
}

function hydratePresetFurniture(presetId: string): PlacedFurnitureItem[] {
  const preset = ROOM_PRESETS.find((item) => item.id === presetId) ?? ROOM_PRESETS[0];
  return preset.defaultFurniture.map((item) => ({
    ...item,
    scale: item.scale ?? 1,
    locked: false,
    instanceId: makeId('furn'),
  }));
}

function clampFurnitureToRoom(
  item: PlacedFurnitureItem,
  dimensions: RoomDimensions
): PlacedFurnitureItem {
  const catalog = getCatalogItem(item.catalogId);
  const scale = clamp(item.scale ?? 1, 0.7, 1.4);
  const halfItemW = ((catalog?.width ?? 0.6) * scale) / 2;
  const halfItemD = ((catalog?.depth ?? 0.6) * scale) / 2;
  const maxX = Math.max(0.2, dimensions.width / 2 - Math.min(halfItemW, dimensions.width / 2 - 0.15));
  const maxZ = Math.max(0.2, dimensions.length / 2 - Math.min(halfItemD, dimensions.length / 2 - 0.15));
  return {
    ...item,
    scale: Number(scale.toFixed(2)),
    x: Number(clamp(item.x, -maxX, maxX).toFixed(2)),
    z: Number(clamp(item.z, -maxZ, maxZ).toFixed(2)),
  };
}

function normalizeSnapshot(raw: Partial<ProjectSnapshot>): ProjectSnapshot | null {
  if (!raw || typeof raw !== 'object' || !raw.dimensions || !raw.materials) {
    return null;
  }
  const curtainColorId = raw.curtain?.colorId ?? raw.materials.curtainColorId ?? DEFAULT_CURTAIN_CONFIG.colorId;
  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : makeId('proj'),
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name : 'پروژه بازیابی‌شده',
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
    editorMode: raw.editorMode === 'bathroom' ? 'bathroom' : 'room',
    presetId: typeof raw.presetId === 'string' ? raw.presetId : ROOM_PRESETS[0].id,
    dimensions: {
      width: clamp(Number(raw.dimensions.width) || 4.8, 2.4, 12),
      length: clamp(Number(raw.dimensions.length) || 4.0, 2.4, 12),
      height: clamp(Number(raw.dimensions.height) || 2.8, 2.4, 4.8),
    },
    materials: {
      ...raw.materials,
      curtainColorId,
    },
    curtain: {
      ...DEFAULT_CURTAIN_CONFIG,
      ...(raw.curtain ?? {}),
      colorId: curtainColorId,
      openPercent: clamp(Number(raw.curtain?.openPercent ?? DEFAULT_CURTAIN_CONFIG.openPercent), 0, 100),
    },
    lighting: raw.lighting ?? {
      presetId: LIGHTING_PRESETS[0].id,
      intensity: LIGHTING_PRESETS[0].defaultIntensity,
      warmth: LIGHTING_PRESETS[0].defaultWarmth,
      accentLightsEnabled: true,
    },
    furniture: Array.isArray(raw.furniture)
      ? raw.furniture.map((f) => ({
          ...f,
          instanceId: f.instanceId || makeId('furn'),
          scale: clamp(Number(f.scale ?? 1), 0.7, 1.4),
          locked: Boolean(f.locked),
        }))
      : [],
    bathroom: {
      ...DEFAULT_BATHROOM_CONFIG,
      ...(raw.bathroom ?? {}),
    },
  };
}

function readSavedProjects(): ProjectSnapshot[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => normalizeSnapshot(entry as Partial<ProjectSnapshot>))
      .filter((entry): entry is ProjectSnapshot => entry !== null);
  } catch {
    return [];
  }
}

function persistProjects(projects: ProjectSnapshot[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function cloneDesignSlice(state: RoomoraState): DesignHistoryState {
  return {
    editorMode: state.editorMode,
    presetId: state.presetId,
    dimensions: { ...state.dimensions },
    materials: { ...state.materials },
    curtain: { ...state.curtain },
    lighting: { ...state.lighting },
    furniture: state.furniture.map((item) => ({ ...item })),
    bathroom: { ...state.bathroom },
  };
}

const initialPreset = ROOM_PRESETS[0];
const initialLighting =
  LIGHTING_PRESETS.find((p) => p.id === initialPreset.defaultLightingId) ?? LIGHTING_PRESETS[0];

export interface RoomoraState {
  // Navigation & Editor UI chrome
  appView: AppView;
  activeTab: EditorTabId;
  editorMode: EditorMode;
  viewportMode: ViewportMode;
  isPanelOpen: boolean;
  isInspectorOpen: boolean;
  isProjectsModalOpen: boolean;
  isExportModalOpen: boolean;
  confirmDialog: ConfirmDialogConfig | null;
  toasts: ToastMessage[];

  // Current project metadata
  currentProjectId: string | null;
  projectName: string;
  isDirty: boolean;
  lastSavedAt: string | null;

  // Shared design state (single source of truth for UI + Mostafa's 3D RoomScene)
  presetId: string;
  dimensions: RoomDimensions;
  materials: MaterialConfig;
  curtain: CurtainConfig;
  lighting: LightingConfig;
  furniture: PlacedFurnitureItem[];
  selectedFurnitureId: string | null;
  bathroom: BathroomConfig;

  // Undo / Redo stacks
  historyPast: DesignHistoryState[];
  historyFuture: DesignHistoryState[];

  // Saved projects list
  savedProjects: ProjectSnapshot[];

  // Navigation / UI actions
  setAppView: (view: AppView) => void;
  startDesigning: (presetId?: string, mode?: EditorMode) => void;
  setActiveTab: (tab: EditorTabId) => void;
  setEditorMode: (mode: EditorMode) => void;
  setViewportMode: (mode: ViewportMode) => void;
  setPanelOpen: (open: boolean) => void;
  setInspectorOpen: (open: boolean) => void;
  setProjectsModalOpen: (open: boolean) => void;
  setExportModalOpen: (open: boolean) => void;
  setProjectName: (name: string) => void;

  // Dialog & toast actions
  openConfirm: (dialog: ConfirmDialogConfig) => void;
  closeConfirm: () => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Room & dimension actions
  applyPreset: (presetId: string, showFeedback?: boolean) => void;
  setDimensions: (partial: Partial<RoomDimensions>) => void;

  // Material & curtain actions
  updateMaterials: (partial: Partial<MaterialConfig>) => void;
  updateCurtain: (partial: Partial<CurtainConfig>) => void;

  // Lighting actions
  applyLightingPreset: (presetId: string) => void;
  updateLighting: (partial: Partial<LightingConfig>) => void;

  // Furniture actions
  addFurniture: (catalogId: string) => void;
  selectFurniture: (instanceId: string | null) => void;
  moveFurniture: (instanceId: string, x: number, z: number, recordHistory?: boolean) => void;
  rotateFurniture: (instanceId: string, rotationDeg: number) => void;
  nudgeFurniture: (instanceId: string, dx: number, dz: number) => void;
  updateFurnitureColor: (instanceId: string, color: string) => void;
  updateFurnitureItem: (
    instanceId: string,
    partial: Partial<Pick<PlacedFurnitureItem, 'label' | 'color' | 'scale' | 'rotation' | 'x' | 'z' | 'locked'>>
  ) => void;
  toggleFurnitureLock: (instanceId: string) => void;
  resetFurnitureTransform: (instanceId: string) => void;
  duplicateFurniture: (instanceId: string) => void;
  removeFurniture: (instanceId: string) => void;
  clearFurniture: () => void;

  // Bathroom actions
  updateBathroom: (partial: Partial<BathroomConfig>) => void;

  // History actions
  captureHistorySnapshot: () => void;
  undo: () => void;
  redo: () => void;

  // Project persistence actions
  saveProject: (nameOverride?: string) => ProjectSnapshot;
  loadProject: (projectId: string) => void;
  importProjectJson: (jsonText: string) => { ok: true; project: ProjectSnapshot } | { ok: false; error: string };
  duplicateSavedProject: (projectId: string) => void;
  deleteSavedProject: (projectId: string) => void;
  resetCurrentRoom: () => void;
}

export const useRoomoraStore = create<RoomoraState>((set, get) => ({
  appView: 'home',
  activeTab: 'room',
  editorMode: 'room',
  viewportMode: 'schematic',
  isPanelOpen: true,
  isInspectorOpen: true,
  isProjectsModalOpen: false,
  isExportModalOpen: false,
  confirmDialog: null,
  toasts: [],

  currentProjectId: null,
  projectName: 'پذیرایی مدرن ایرانی',
  isDirty: false,
  lastSavedAt: null,

  presetId: initialPreset.id,
  dimensions: { ...initialPreset.dimensions },
  materials: { ...initialPreset.defaultMaterials },
  curtain: {
    ...DEFAULT_CURTAIN_CONFIG,
    colorId: initialPreset.defaultMaterials.curtainColorId,
  },
  lighting: {
    presetId: initialLighting.id,
    intensity: initialLighting.defaultIntensity,
    warmth: initialLighting.defaultWarmth,
    accentLightsEnabled: true,
  },
  furniture: hydratePresetFurniture(initialPreset.id),
  selectedFurnitureId: null,
  bathroom: { ...DEFAULT_BATHROOM_CONFIG },

  historyPast: [],
  historyFuture: [],

  savedProjects: readSavedProjects(),

  setAppView: (view) => set({ appView: view }),

  startDesigning: (presetId, mode = 'room') => {
    const state = get();
    if (presetId) {
      state.applyPreset(presetId, false);
    }
    set({
      appView: 'editor',
      editorMode: mode,
      activeTab: mode === 'bathroom' ? 'bathroom' : 'room',
      isPanelOpen: true,
    });
  },

  setActiveTab: (tab) =>
    set((state) => ({
      activeTab: tab,
      editorMode:
        tab === 'bathroom'
          ? 'bathroom'
          : tab === 'lighting'
          ? state.editorMode
          : 'room',
      isPanelOpen: true,
    })),

  setEditorMode: (mode) =>
    set((state) => ({
      editorMode: mode,
      activeTab:
        mode === 'bathroom'
          ? 'bathroom'
          : state.activeTab === 'bathroom'
          ? 'room'
          : state.activeTab,
      selectedFurnitureId: mode === 'bathroom' ? null : state.selectedFurnitureId,
    })),

  setViewportMode: (mode) => set({ viewportMode: mode }),

  setPanelOpen: (open) => set({ isPanelOpen: open }),

  setInspectorOpen: (open) => set({ isInspectorOpen: open }),

  setProjectsModalOpen: (open) => set({ isProjectsModalOpen: open }),

  setExportModalOpen: (open) => set({ isExportModalOpen: open }),

  setProjectName: (name) => set({ projectName: name, isDirty: true }),

  openConfirm: (dialog) => set({ confirmDialog: dialog }),
  closeConfirm: () => set({ confirmDialog: null }),

  pushToast: (toast) => {
    const id = makeId('toast');
    set((state) => ({
      toasts: [...state.toasts.slice(-3), { ...toast, id }],
    }));
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        get().dismissToast(id);
      }, 3600);
    }
  },

  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  captureHistorySnapshot: () =>
    set((state) => ({
      historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneDesignSlice(state)],
      historyFuture: [],
    })),

  applyPreset: (presetId, showFeedback = true) => {
    const preset = ROOM_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    const lightingPreset =
      LIGHTING_PRESETS.find((l) => l.id === preset.defaultLightingId) ?? LIGHTING_PRESETS[0];

    set((state) => ({
      historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneDesignSlice(state)],
      historyFuture: [],
      editorMode: 'room',
      presetId: preset.id,
      projectName: state.currentProjectId ? state.projectName : preset.name,
      dimensions: { ...preset.dimensions },
      materials: { ...preset.defaultMaterials },
      curtain: {
        ...DEFAULT_CURTAIN_CONFIG,
        colorId: preset.defaultMaterials.curtainColorId,
      },
      lighting: {
        presetId: lightingPreset.id,
        intensity: lightingPreset.defaultIntensity,
        warmth: lightingPreset.defaultWarmth,
        accentLightsEnabled: true,
      },
      furniture: hydratePresetFurniture(preset.id),
      selectedFurnitureId: null,
      isDirty: true,
    }));

    if (showFeedback) {
      get().pushToast({
        title: `الگوی «${preset.name}» اعمال شد`,
        description: 'ابعاد، متریال‌ها، پرده و چیدمان اولیه به‌روزرسانی شدند.',
        tone: 'success',
      });
    }
  },

  setDimensions: (partial) =>
    set((state) => {
      const nextDimensions: RoomDimensions = {
        width: clamp(Number((partial.width ?? state.dimensions.width).toFixed(1)), 2.4, 12),
        length: clamp(Number((partial.length ?? state.dimensions.length).toFixed(1)), 2.4, 12),
        height: clamp(Number((partial.height ?? state.dimensions.height).toFixed(2)), 2.4, 4.8),
      };
      return {
        historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneDesignSlice(state)],
        historyFuture: [],
        dimensions: nextDimensions,
        furniture: state.furniture.map((item) => clampFurnitureToRoom(item, nextDimensions)),
        isDirty: true,
      };
    }),

  updateMaterials: (partial) =>
    set((state) => ({
      historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneDesignSlice(state)],
      historyFuture: [],
      materials: { ...state.materials, ...partial },
      curtain: partial.curtainColorId
        ? { ...state.curtain, colorId: partial.curtainColorId }
        : state.curtain,
      isDirty: true,
    })),

  updateCurtain: (partial) =>
    set((state) => {
      const nextCurtain: CurtainConfig = {
        ...state.curtain,
        ...partial,
        openPercent:
          partial.openPercent !== undefined
            ? clamp(Math.round(partial.openPercent), 0, 100)
            : state.curtain.openPercent,
      };
      return {
        historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneDesignSlice(state)],
        historyFuture: [],
        curtain: nextCurtain,
        materials:
          partial.colorId !== undefined
            ? { ...state.materials, curtainColorId: partial.colorId }
            : state.materials,
        isDirty: true,
      };
    }),

  applyLightingPreset: (presetId) => {
    const preset = LIGHTING_PRESETS.find((l) => l.id === presetId);
    if (!preset) return;
    set((state) => ({
      historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneDesignSlice(state)],
      historyFuture: [],
      lighting: {
        ...state.lighting,
        presetId: preset.id,
        intensity: preset.defaultIntensity,
        warmth: preset.defaultWarmth,
      },
      isDirty: true,
    }));
  },

  updateLighting: (partial) =>
    set((state) => ({
      historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneDesignSlice(state)],
      historyFuture: [],
      lighting: {
        ...state.lighting,
        ...partial,
        intensity:
          partial.intensity !== undefined
            ? clamp(Number(partial.intensity.toFixed(2)), 0.3, 1.4)
            : state.lighting.intensity,
        warmth:
          partial.warmth !== undefined
            ? clamp(Math.round(partial.warmth), 0, 100)
            : state.lighting.warmth,
      },
      isDirty: true,
    })),

  addFurniture: (catalogId) => {
    const catalog = getCatalogItem(catalogId);
    if (!catalog) return;
    const state = get();
    const offset = ((state.furniture.length % 5) - 2) * 0.25;
    const newItem = clampFurnitureToRoom(
      {
        instanceId: makeId('furn'),
        catalogId: catalog.id,
        label: catalog.name,
        x: offset,
        z: offset * 0.6,
        rotation: 0,
        color: catalog.defaultColor,
        scale: 1,
        locked: false,
      },
      state.dimensions
    );

    set((prev) => ({
      historyPast: [...prev.historyPast.slice(-(MAX_HISTORY - 1)), cloneDesignSlice(prev)],
      historyFuture: [],
      editorMode: 'room',
      furniture: [...prev.furniture, newItem],
      selectedFurnitureId: newItem.instanceId,
      isInspectorOpen: true,
      isDirty: true,
    }));

    get().pushToast({
      title: `«${catalog.name}» به فضا اضافه شد`,
      description: 'مشخصات شیء در پنل سمت چپ آماده ویرایش است.',
      tone: 'success',
    });
  },

  selectFurniture: (instanceId) =>
    set((state) => ({
      selectedFurnitureId: instanceId,
      isInspectorOpen: instanceId ? true : state.isInspectorOpen,
    })),

  moveFurniture: (instanceId, x, z, recordHistory = false) =>
    set((state) => {
      const target = state.furniture.find((item) => item.instanceId === instanceId);
      if (!target || target.locked) return state;
      const nextFurniture = state.furniture.map((item) =>
        item.instanceId === instanceId
          ? clampFurnitureToRoom({ ...item, x, z }, state.dimensions)
          : item
      );
      return {
        ...(recordHistory
          ? {
              historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneDesignSlice(state)],
              historyFuture: [],
            }
          : {}),
        furniture: nextFurniture,
        isDirty: true,
      };
    }),

  rotateFurniture: (instanceId, rotationDeg) =>
    set((state) => ({
      historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneDesignSlice(state)],
      historyFuture: [],
      furniture: state.furniture.map((item) =>
        item.instanceId === instanceId
          ? { ...item, rotation: ((Math.round(rotationDeg) % 360) + 360) % 360 }
          : item
      ),
      isDirty: true,
    })),

  nudgeFurniture: (instanceId, dx, dz) => {
    const target = get().furniture.find((item) => item.instanceId === instanceId);
    if (!target || target.locked) return;
    get().moveFurniture(instanceId, target.x + dx, target.z + dz, true);
  },

  updateFurnitureColor: (instanceId, color) =>
    set((state) => ({
      historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneDesignSlice(state)],
      historyFuture: [],
      furniture: state.furniture.map((item) =>
        item.instanceId === instanceId ? { ...item, color } : item
      ),
      isDirty: true,
    })),

  updateFurnitureItem: (instanceId, partial) =>
    set((state) => ({
      historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneDesignSlice(state)],
      historyFuture: [],
      furniture: state.furniture.map((item) => {
        if (item.instanceId !== instanceId) return item;
        const merged: PlacedFurnitureItem = {
          ...item,
          ...partial,
          rotation:
            partial.rotation !== undefined
              ? ((Math.round(partial.rotation) % 360) + 360) % 360
              : item.rotation,
        };
        return clampFurnitureToRoom(merged, state.dimensions);
      }),
      isDirty: true,
    })),

  toggleFurnitureLock: (instanceId) => {
    const target = get().furniture.find((item) => item.instanceId === instanceId);
    if (!target) return;
    const nextLocked = !target.locked;
    set((state) => ({
      furniture: state.furniture.map((item) =>
        item.instanceId === instanceId ? { ...item, locked: nextLocked } : item
      ),
      isDirty: true,
    }));
    get().pushToast({
      title: nextLocked
        ? `موقعیت «${target.label}» قفل شد`
        : `قفل «${target.label}» باز شد`,
      tone: 'info',
    });
  },

  resetFurnitureTransform: (instanceId) => {
    const target = get().furniture.find((item) => item.instanceId === instanceId);
    if (!target) return;
    set((state) => ({
      historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneDesignSlice(state)],
      historyFuture: [],
      furniture: state.furniture.map((item) =>
        item.instanceId === instanceId
          ? clampFurnitureToRoom({ ...item, x: 0, z: 0, rotation: 0, scale: 1 }, state.dimensions)
          : item
      ),
      isDirty: true,
    }));
    get().pushToast({
      title: `چیدمان «${target.label}» در مرکز بازنشانی شد`,
      tone: 'info',
    });
  },

  duplicateFurniture: (instanceId) => {
    const state = get();
    const target = state.furniture.find((item) => item.instanceId === instanceId);
    if (!target) return;
    const copy = clampFurnitureToRoom(
      {
        ...target,
        locked: false,
        instanceId: makeId('furn'),
        x: target.x + 0.35,
        z: target.z + 0.35,
      },
      state.dimensions
    );
    set((prev) => ({
      historyPast: [...prev.historyPast.slice(-(MAX_HISTORY - 1)), cloneDesignSlice(prev)],
      historyFuture: [],
      furniture: [...prev.furniture, copy],
      selectedFurnitureId: copy.instanceId,
      isDirty: true,
    }));
    get().pushToast({
      title: `نسخه کپی از «${target.label}» ایجاد شد`,
      tone: 'info',
    });
  },

  removeFurniture: (instanceId) => {
    const target = get().furniture.find((item) => item.instanceId === instanceId);
    if (!target) return;
    set((state) => ({
      historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneDesignSlice(state)],
      historyFuture: [],
      furniture: state.furniture.filter((item) => item.instanceId !== instanceId),
      selectedFurnitureId:
        state.selectedFurnitureId === instanceId ? null : state.selectedFurnitureId,
      isDirty: true,
    }));
    get().pushToast({
      title: `«${target.label}» حذف شد`,
      tone: 'info',
    });
  },

  clearFurniture: () => {
    set((state) => ({
      historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneDesignSlice(state)],
      historyFuture: [],
      furniture: [],
      selectedFurnitureId: null,
      isDirty: true,
    }));
    get().pushToast({
      title: 'تمام مبلمان از فضا پاک شد',
      tone: 'warning',
    });
  },

  updateBathroom: (partial) =>
    set((state) => ({
      historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneDesignSlice(state)],
      historyFuture: [],
      bathroom: { ...state.bathroom, ...partial },
      isDirty: true,
    })),

  undo: () =>
    set((state) => {
      if (state.historyPast.length === 0) return state;
      const previous = state.historyPast[state.historyPast.length - 1];
      return {
        ...previous,
        selectedFurnitureId: null,
        historyPast: state.historyPast.slice(0, -1),
        historyFuture: [cloneDesignSlice(state), ...state.historyFuture.slice(0, MAX_HISTORY - 1)],
        isDirty: true,
      };
    }),

  redo: () =>
    set((state) => {
      if (state.historyFuture.length === 0) return state;
      const next = state.historyFuture[0];
      return {
        ...next,
        selectedFurnitureId: null,
        historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneDesignSlice(state)],
        historyFuture: state.historyFuture.slice(1),
        isDirty: true,
      };
    }),

  saveProject: (nameOverride) => {
    const state = get();
    const trimmedName = (nameOverride ?? state.projectName).trim() || 'طرح بدون نام';
    const id = state.currentProjectId ?? makeId('proj');
    const updatedAt = new Date().toISOString();

    const snapshot: ProjectSnapshot = {
      id,
      name: trimmedName,
      updatedAt,
      editorMode: state.editorMode,
      presetId: state.presetId,
      dimensions: { ...state.dimensions },
      materials: { ...state.materials },
      curtain: { ...state.curtain },
      lighting: { ...state.lighting },
      furniture: state.furniture.map((item) => ({ ...item })),
      bathroom: { ...state.bathroom },
    };

    const existingIndex = state.savedProjects.findIndex((p) => p.id === id);
    const nextProjects =
      existingIndex >= 0
        ? state.savedProjects.map((p) => (p.id === id ? snapshot : p))
        : [snapshot, ...state.savedProjects];

    persistProjects(nextProjects);

    set({
      savedProjects: nextProjects,
      currentProjectId: id,
      projectName: trimmedName,
      lastSavedAt: updatedAt,
      isDirty: false,
    });

    get().pushToast({
      title: `پروژه «${trimmedName}» ذخیره شد`,
      description: 'ذخیره‌سازی در حافظه مرورگر (LocalStorage) انجام شد.',
      tone: 'success',
    });

    return snapshot;
  },

  loadProject: (projectId) => {
    const project = get().savedProjects.find((p) => p.id === projectId);
    if (!project) return;
    set({
      appView: 'editor',
      currentProjectId: project.id,
      projectName: project.name,
      lastSavedAt: project.updatedAt,
      isDirty: false,
      editorMode: project.editorMode,
      activeTab: project.editorMode === 'bathroom' ? 'bathroom' : 'room',
      presetId: project.presetId,
      dimensions: { ...project.dimensions },
      materials: { ...project.materials },
      curtain: { ...project.curtain },
      lighting: { ...project.lighting },
      furniture: project.furniture.map((item) => ({ ...item })),
      bathroom: { ...project.bathroom },
      selectedFurnitureId: null,
      historyPast: [],
      historyFuture: [],
      isProjectsModalOpen: false,
    });
    get().pushToast({
      title: `پروژه «${project.name}» بازیابی شد`,
      tone: 'success',
    });
  },

  importProjectJson: (jsonText) => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<ProjectSnapshot> & { projectName?: string };
      const normalized = normalizeSnapshot({
        ...parsed,
        id: makeId('proj'),
        name: parsed.name || parsed.projectName || 'پروژه واردشده',
        updatedAt: new Date().toISOString(),
      });
      if (!normalized) {
        return {
          ok: false,
          error: 'ساختار فایل JSON معتبر نیست؛ فیلدهای ابعاد یا متریال یافت نشد.',
        };
      }
      const nextProjects = [normalized, ...get().savedProjects];
      persistProjects(nextProjects);
      set({
        savedProjects: nextProjects,
        appView: 'editor',
        currentProjectId: normalized.id,
        projectName: normalized.name,
        lastSavedAt: normalized.updatedAt,
        isDirty: false,
        editorMode: normalized.editorMode,
        activeTab: normalized.editorMode === 'bathroom' ? 'bathroom' : 'room',
        presetId: normalized.presetId,
        dimensions: { ...normalized.dimensions },
        materials: { ...normalized.materials },
        curtain: { ...normalized.curtain },
        lighting: { ...normalized.lighting },
        furniture: normalized.furniture.map((item) => ({ ...item })),
        bathroom: { ...normalized.bathroom },
        selectedFurnitureId: null,
        historyPast: [],
        historyFuture: [],
        isProjectsModalOpen: false,
      });
      get().pushToast({
        title: `پروژه «${normalized.name}» وارد شد`,
        description: 'تمام تنظیمات از فایل JSON بازیابی شدند.',
        tone: 'success',
      });
      return { ok: true, project: normalized };
    } catch {
      return {
        ok: false,
        error: 'امکان خواندن فایل JSON وجود ندارد. لطفاً یک فایل خروجی معتبر رومورا انتخاب کنید.',
      };
    }
  },

  duplicateSavedProject: (projectId) => {
    const state = get();
    const project = state.savedProjects.find((p) => p.id === projectId);
    if (!project) return;
    const copy: ProjectSnapshot = {
      ...project,
      id: makeId('proj'),
      name: `${project.name} (کپی)`,
      updatedAt: new Date().toISOString(),
    };
    const nextProjects = [copy, ...state.savedProjects];
    persistProjects(nextProjects);
    set({ savedProjects: nextProjects });
    get().pushToast({
      title: `کپی از «${project.name}» ساخته شد`,
      tone: 'info',
    });
  },

  deleteSavedProject: (projectId) => {
    const state = get();
    const target = state.savedProjects.find((p) => p.id === projectId);
    if (!target) return;
    const nextProjects = state.savedProjects.filter((p) => p.id !== projectId);
    persistProjects(nextProjects);
    set({
      savedProjects: nextProjects,
      currentProjectId: state.currentProjectId === projectId ? null : state.currentProjectId,
    });
    get().pushToast({
      title: `پروژه «${target.name}» حذف شد`,
      tone: 'info',
    });
  },

  resetCurrentRoom: () => {
    const state = get();
    state.applyPreset(state.presetId, false);
    set({ bathroom: { ...DEFAULT_BATHROOM_CONFIG } });
    get().pushToast({
      title: 'تنظیمات فضا به حالت اولیه بازگردانده شد',
      tone: 'info',
    });
  },
}));
