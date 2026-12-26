import type { FurnitureType } from '@/store/types';

export interface FurnitureDef {
  type: FurnitureType;
  /** Persian display name */
  label: string;
  /** category used to group the catalog in the UI */
  category: 'seating' | 'tables' | 'storage' | 'sleep' | 'decor' | 'bath';
  /** footprint size in meters [width(X), height(Y), depth(Z)] */
  size: [number, number, number];
  /** default material base color */
  color: string;
  /** y position of the object's base (usually 0, sits on floor) */
  baseY: number;
  /** whether the item should be excluded from non-bathroom rooms */
  bathroomOnly?: boolean;
}

export const FURNITURE: Record<FurnitureType, FurnitureDef> = {
  sofa: {
    type: 'sofa',
    label: 'مبل راحتی',
    category: 'seating',
    size: [2.1, 0.85, 0.95],
    color: '#9a3412',
    baseY: 0,
  },
  armchair: {
    type: 'armchair',
    label: 'صندلی مبل',
    category: 'seating',
    size: [0.9, 0.85, 0.9],
    color: '#b45309',
    baseY: 0,
  },
  pouf: {
    type: 'pouf',
    label: 'پاف',
    category: 'seating',
    size: [0.55, 0.4, 0.55],
    color: '#d97706',
    baseY: 0,
  },
  coffeeTable: {
    type: 'coffeeTable',
    label: 'میز عسلی',
    category: 'tables',
    size: [1.1, 0.4, 0.6],
    color: '#78350f',
    baseY: 0,
  },
  diningTable: {
    type: 'diningTable',
    label: 'میز ناهارخوری',
    category: 'tables',
    size: [1.8, 0.75, 0.9],
    color: '#92400e',
    baseY: 0,
  },
  diningChair: {
    type: 'diningChair',
    label: 'صندلی ناهارخوری',
    category: 'seating',
    size: [0.5, 0.9, 0.5],
    color: '#a16207',
    baseY: 0,
  },
  bed: {
    type: 'bed',
    label: 'تخت خواب',
    category: 'sleep',
    size: [1.8, 0.55, 2.0],
    color: '#7c2d12',
    baseY: 0,
  },
  nightstand: {
    type: 'nightstand',
    label: 'پاتختی',
    category: 'storage',
    size: [0.5, 0.5, 0.4],
    color: '#92400e',
    baseY: 0,
  },
  wardrobe: {
    type: 'wardrobe',
    label: 'کمد لباس',
    category: 'storage',
    size: [1.6, 2.1, 0.6],
    color: '#854d0e',
    baseY: 0,
  },
  bookshelf: {
    type: 'bookshelf',
    label: 'کتابخانه',
    category: 'storage',
    size: [1.2, 1.8, 0.35],
    color: '#78350f',
    baseY: 0,
  },
  tvStand: {
    type: 'tvStand',
    label: 'پایه تلویزیون',
    category: 'storage',
    size: [1.6, 0.45, 0.4],
    color: '#1f2937',
    baseY: 0,
  },
  tv: {
    type: 'tv',
    label: 'تلویزیون',
    category: 'decor',
    size: [1.2, 0.7, 0.06],
    color: '#0f172a',
    baseY: 0.5,
  },
  rug: {
    type: 'rug',
    label: 'فرش',
    category: 'decor',
    size: [2.4, 0.03, 1.6],
    color: '#b91c1c',
    baseY: 0.012,
  },
  floorLamp: {
    type: 'floorLamp',
    label: 'چراغ خواب ایستاده',
    category: 'decor',
    size: [0.35, 1.6, 0.35],
    color: '#fcd34d',
    baseY: 0,
  },
  chandelier: {
    type: 'chandelier',
    label: 'لوستر',
    category: 'decor',
    size: [0.8, 0.6, 0.8],
    color: '#fde68a',
    baseY: 0,
  },
  plant: {
    type: 'plant',
    label: 'گلدان گیاه',
    category: 'decor',
    size: [0.5, 1.1, 0.5],
    color: '#15803d',
    baseY: 0,
  },
  // Bathroom fixtures
  toilet: {
    type: 'toilet',
    label: 'توالت',
    category: 'bath',
    size: [0.5, 0.8, 0.7],
    color: '#f8fafc',
    baseY: 0,
    bathroomOnly: true,
  },
  sink: {
    type: 'sink',
    label: 'روشویی',
    category: 'bath',
    size: [0.6, 0.85, 0.45],
    color: '#f1f5f9',
    baseY: 0,
    bathroomOnly: true,
  },
  bathtub: {
    type: 'bathtub',
    label: 'وان حمام',
    category: 'bath',
    size: [1.6, 0.6, 0.7],
    color: '#ffffff',
    baseY: 0,
    bathroomOnly: true,
  },
  mirror: {
    type: 'mirror',
    label: 'آینه',
    category: 'bath',
    size: [0.8, 1.2, 0.05],
    color: '#bae6fd',
    baseY: 1.0,
    bathroomOnly: true,
  },
};

export const FURNITURE_LIST = Object.values(FURNITURE);

export const FURNITURE_CATEGORIES: {
  id: FurnitureDef['category'];
  label: string;
}[] = [
  { id: 'seating', label: 'نشیمن' },
  { id: 'tables', label: 'میزها' },
  { id: 'storage', label: 'کمد و قفسه' },
  { id: 'sleep', label: 'خواب' },
  { id: 'decor', label: 'تزیینی' },
  { id: 'bath', label: 'سرویس بهداشتی' },
];
