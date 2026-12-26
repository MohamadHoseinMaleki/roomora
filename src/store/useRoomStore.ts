import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getCatalogItem } from '../data/catalog';
import { ROOM_PRESETS } from '../data/presets';
import type {
  FurnitureInstance,
  FurnitureType,
  LayoutPreset,
  RoomConfig,
  SavedProject,
} from '../types';

const DEFAULT_PRESET: LayoutPreset = ROOM_PRESETS[0]!;

export function createUid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function materializePreset(preset: LayoutPreset): FurnitureInstance[] {
  return preset.items.map((item) => {
    const catalog = getCatalogItem(item.catalogId);
    return {
      uid: createUid(),
      catalogId: item.catalogId,
      type: item.catalogId,
      nameFa: catalog.nameFa,
      position: [...item.position] as [number, number],
      rotationY: item.rotationY,
      color: item.color ?? catalog.defaultColor,
    };
  });
}

/** محدود کردن مرکز آیتم به داخل کف اتاق با درنظرگرفتن چرخش */
function clampToRoom(
  room: RoomConfig,
  type: FurnitureType,
  pos: [number, number],
  rotationYDeg: number,
): [number, number] {
  const { size } = getCatalogItem(type);
  const rad = (rotationYDeg * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad));
  const sin = Math.abs(Math.sin(rad));
  const effW = size[0] * cos + size[1] * sin;
  const effD = size[0] * sin + size[1] * cos;
  const maxX = Math.max(0, room.width / 2 - effW / 2 - 0.04);
  const maxZ = Math.max(0, room.depth / 2 - effD / 2 - 0.04);
  return [
    Math.min(maxX, Math.max(-maxX, pos[0])),
    Math.min(maxZ, Math.max(-maxZ, pos[1])),
  ];
}

function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

interface RoomState {
  room: RoomConfig;
  items: FurnitureInstance[];
  selectedUid: string | null;
  draggingUid: string | null;
  resetViewNonce: number;
  projectName: string;
  savedProjects: SavedProject[];

  setRoom: (patch: Partial<RoomConfig>) => void;
  setProjectName: (nameFa: string) => void;
  select: (uid: string | null) => void;
  setDragging: (uid: string | null) => void;
  requestResetView: () => void;

  addItem: (catalogId: FurnitureType) => void;
  removeItem: (uid: string) => void;
  duplicateItem: (uid: string) => void;
  moveItem: (uid: string, position: [number, number]) => void;
  nudgeItem: (uid: string, dx: number, dz: number) => void;
  rotateItem: (uid: string, rotationYDeg: number) => void;
  setItemColor: (uid: string, color: string) => void;
  clearItems: () => void;

  applyPreset: (preset: LayoutPreset) => void;
  saveProject: () => void;
  loadProject: (id: string) => void;
  loadProjectData: (room: RoomConfig, items: FurnitureInstance[], nameFa?: string) => void;
  deleteProject: (id: string) => void;
}

export const useRoomStore = create<RoomState>()(
  persist(
    (set, get) => ({
      room: { ...DEFAULT_PRESET.room },
      items: materializePreset(DEFAULT_PRESET),
      selectedUid: null,
      draggingUid: null,
      resetViewNonce: 0,
      projectName: 'پروژه من',
      savedProjects: [],

      setRoom: (patch) =>
        set((s) => {
          const room = { ...s.room, ...patch };
          // با تغییر ابعاد، همه آیتم‌ها دوباره داخل اتاق محدود می‌شوند
          const items = s.items.map((it) => ({
            ...it,
            position: clampToRoom(room, it.type, it.position, it.rotationY),
          }));
          return { room, items };
        }),

      setProjectName: (projectName) => set({ projectName }),
      select: (selectedUid) => set({ selectedUid }),
      setDragging: (draggingUid) => set({ draggingUid }),
      requestResetView: () => set((s) => ({ resetViewNonce: s.resetViewNonce + 1 })),

      addItem: (catalogId) => {
        const catalog = getCatalogItem(catalogId);
        const { room, items } = get();
        const sameTypeCount = items.filter((it) => it.catalogId === catalogId).length;
        // Task 008: پخش‌شدن آیتم‌های افزوده متوالی (حتی از نوع‌های مختلف) برای جلوگیری از هم‌پوشانی کامل
        const sequence = items.length + sameTypeCount;
        const offset = (sequence % 5) * 0.35 - 0.7;
        const uid = createUid();
        const position = clampToRoom(
          room,
          catalogId,
          [offset, offset * 0.7],
          0,
        );
        set({
          items: [
            ...items,
            {
              uid,
              catalogId,
              type: catalogId,
              nameFa: catalog.nameFa,
              position,
              rotationY: 0,
              color: catalog.defaultColor,
            },
          ],
          selectedUid: uid,
        });
      },

      removeItem: (uid) =>
        set((s) => ({
          items: s.items.filter((it) => it.uid !== uid),
          selectedUid: s.selectedUid === uid ? null : s.selectedUid,
        })),

      duplicateItem: (uid) => {
        const source = get().items.find((it) => it.uid === uid);
        if (!source) return;
        const newUid = createUid();
        const position = clampToRoom(
          get().room,
          source.type,
          [source.position[0] + 0.4, source.position[1] + 0.4],
          source.rotationY,
        );
        set((s) => ({
          items: [...s.items, { ...source, uid: newUid, position }],
          selectedUid: newUid,
        }));
      },

      moveItem: (uid, position) =>
        set((s) => ({
          items: s.items.map((it) =>
            it.uid === uid
              ? { ...it, position: clampToRoom(s.room, it.type, position, it.rotationY) }
              : it,
          ),
        })),

      nudgeItem: (uid, dx, dz) => {
        const item = get().items.find((it) => it.uid === uid);
        if (!item) return;
        get().moveItem(uid, [item.position[0] + dx, item.position[1] + dz]);
      },

      rotateItem: (uid, rotationYDeg) =>
        set((s) => ({
          items: s.items.map((it) => {
            if (it.uid !== uid) return it;
            const rotationY = normalizeDeg(rotationYDeg);
            return {
              ...it,
              rotationY,
              position: clampToRoom(s.room, it.type, it.position, rotationY),
            };
          }),
        })),

      setItemColor: (uid, color) =>
        set((s) => ({
          items: s.items.map((it) => (it.uid === uid ? { ...it, color } : it)),
        })),

      clearItems: () => set({ items: [], selectedUid: null }),

      applyPreset: (preset) =>
        set({
          room: { ...preset.room },
          items: materializePreset(preset),
          selectedUid: null,
          draggingUid: null,
        }),

      saveProject: () => {
        const { room, items, projectName, savedProjects } = get();
        const entry: SavedProject = {
          id: createUid(),
          nameFa: projectName.trim() || 'پروژه بدون نام',
          savedAt: new Date().toISOString(),
          room: { ...room },
          items: items.map((it) => ({ ...it, position: [...it.position] as [number, number] })),
        };
        set({ savedProjects: [entry, ...savedProjects].slice(0, 30) });
      },

      loadProject: (id) => {
        const target = get().savedProjects.find((p) => p.id === id);
        if (!target) return;
        set({
          room: { ...target.room },
          items: target.items.map((it) => ({ ...it })),
          projectName: target.nameFa,
          selectedUid: null,
          draggingUid: null,
        });
      },

      loadProjectData: (room, items, nameFa) =>
        set({
          room: { ...room },
          items: items.map((it) => ({
            ...it,
            uid: it.uid || createUid(),
            position: [...it.position] as [number, number],
          })),
          projectName: nameFa?.trim() || 'پروژه واردشده',
          selectedUid: null,
          draggingUid: null,
        }),

      deleteProject: (id) =>
        set((s) => ({ savedProjects: s.savedProjects.filter((p) => p.id !== id) })),
    }),
    {
      name: 'roomora-project-v1',
      partialize: (s) => ({
        room: s.room,
        items: s.items,
        projectName: s.projectName,
        savedProjects: s.savedProjects,
      }),
    },
  ),
);

export function getSelectedItem(state: RoomState): FurnitureInstance | null {
  return state.items.find((it) => it.uid === state.selectedUid) ?? null;
}
