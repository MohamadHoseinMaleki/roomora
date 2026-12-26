import type { FurnitureFootprint, FurnitureType } from '../../types/room';

export interface FurnitureCatalogEntry {
  type: FurnitureType;
  labelFa: string;
  defaultColor: string;
  footprint: FurnitureFootprint;
  /**
   * Optional GLB/GLTF asset URL. When set, the furniture layer renders the
   * loaded model instead of the procedural primitive; the store, selection
   * and TransformControls wiring are unchanged because they operate on the
   * wrapper Object3D.
   */
  modelUrl?: string;
}

/**
 * Primitive-based furniture for now; entries may set `modelUrl` to plug in
 * GLB assets without touching interaction code.
 */
export const FURNITURE_CATALOG: FurnitureCatalogEntry[] = [
  { type: 'sofa', labelFa: 'مبل سه‌نفره', defaultColor: '#7a8ba0', footprint: { width: 2.0, depth: 0.9, height: 0.85 } },
  { type: 'armchair', labelFa: 'مبل تک‌نفره', defaultColor: '#b07d4f', footprint: { width: 0.85, depth: 0.85, height: 0.9 } },
  { type: 'coffeeTable', labelFa: 'میز جلو مبلی', defaultColor: '#8a6a4a', footprint: { width: 1.1, depth: 0.6, height: 0.45 } },
  { type: 'diningTable', labelFa: 'میز ناهارخوری', defaultColor: '#6b4f35', footprint: { width: 1.6, depth: 0.9, height: 0.75 } },
  { type: 'bed', labelFa: 'تخت‌خواب', defaultColor: '#a3b18a', footprint: { width: 1.6, depth: 2.1, height: 0.6 } },
  { type: 'bookshelf', labelFa: 'کتابخانه', defaultColor: '#7f5539', footprint: { width: 1.0, depth: 0.35, height: 1.9 } },
  { type: 'tvStand', labelFa: 'میز تلویزیون', defaultColor: '#4a4a4a', footprint: { width: 1.8, depth: 0.45, height: 0.5 } },
  { type: 'plant', labelFa: 'گلدان', defaultColor: '#588157', footprint: { width: 0.45, depth: 0.45, height: 1.1 } },
  { type: 'floorLamp', labelFa: 'آباژور ایستاده', defaultColor: '#e9c46a', footprint: { width: 0.4, depth: 0.4, height: 1.6 } },
  { type: 'rug', labelFa: 'فرش', defaultColor: '#bc6c25', footprint: { width: 2.4, depth: 1.7, height: 0.03 } },
  { type: 'chair', labelFa: 'صندلی', defaultColor: '#606c38', footprint: { width: 0.5, depth: 0.5, height: 0.9 } },
  { type: 'desk', labelFa: 'میز کار', defaultColor: '#9c6644', footprint: { width: 1.4, depth: 0.7, height: 0.75 } },
];

export const FURNITURE_BY_TYPE: Record<FurnitureType, FurnitureCatalogEntry> =
  Object.fromEntries(FURNITURE_CATALOG.map((e) => [e.type, e])) as Record<
    FurnitureType,
    FurnitureCatalogEntry
  >;

const FURNITURE_TYPE_SET = new Set<string>(FURNITURE_CATALOG.map((e) => e.type));

export function isFurnitureType(value: unknown): value is FurnitureType {
  return typeof value === 'string' && FURNITURE_TYPE_SET.has(value);
}

export function defaultFurnitureFor(type: FurnitureType, index: number) {
  const entry = FURNITURE_BY_TYPE[type];
  // Stagger new items so they don't stack exactly on top of each other.
  const offset = (index % 5) * 0.35 - 0.7;
  return {
    id: `${type}-${Date.now().toString(36)}-${index}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    position: [offset, 0, offset * 0.6] as [number, number, number],
    rotationY: 0,
    color: entry.defaultColor,
  };
}
