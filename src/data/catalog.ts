import type { CatalogItem, FurnitureType } from '../types';

export const CATALOG: CatalogItem[] = [
  { id: 'sofa', type: 'sofa', nameFa: 'مبل راحتی دو نفره', categoryFa: 'نشیمن', descriptionFa: 'مبل اصلی برای استراحت و پذیرایی', defaultColor: '#b5654d', size: [2.2, 0.95, 1.05] },
  { id: 'armchair', type: 'armchair', nameFa: 'مبل تک‌نفره', categoryFa: 'نشیمن', descriptionFa: 'صندلی راحتی برای گوشه دنج اتاق', defaultColor: '#7a8b6f', size: [0.95, 0.9, 1.0] },
  { id: 'coffeeTable', type: 'coffeeTable', nameFa: 'میز جلو مبلی', categoryFa: 'نشیمن', descriptionFa: 'میز چوبی میان مبل‌ها', defaultColor: '#8a5a3b', size: [1.2, 0.6, 0.45] },
  { id: 'tvConsole', type: 'tvConsole', nameFa: 'کنسول تلویزیون', categoryFa: 'نشیمن', descriptionFa: 'به همراه نمایشگر دیواری', defaultColor: '#6b4630', size: [1.8, 0.45, 1.55] },
  { id: 'bookshelf', type: 'bookshelf', nameFa: 'کتابخانه چوبی', categoryFa: 'نشیمن', descriptionFa: 'قفسه کتاب با طبقه‌های چوبی', defaultColor: '#7d5233', size: [1.6, 0.38, 1.9] },
  { id: 'diningTable', type: 'diningTable', nameFa: 'میز ناهارخوری', categoryFa: 'نشیمن', descriptionFa: 'میز شش نفره چوبی', defaultColor: '#8a5a3b', size: [1.8, 1.0, 0.76] },
  { id: 'chair', type: 'chair', nameFa: 'صندلی ناهارخوری', categoryFa: 'نشیمن', descriptionFa: 'صندلی چوبی ساده', defaultColor: '#a06a42', size: [0.48, 0.48, 0.92] },
  { id: 'bed', type: 'bed', nameFa: 'تخت دونفره', categoryFa: 'اتاق خواب', descriptionFa: 'تخت با روتختی و بالش', defaultColor: '#7a8b6f', size: [1.8, 2.25, 1.05] },
  { id: 'wardrobe', type: 'wardrobe', nameFa: 'کمد لباس', categoryFa: 'اتاق خواب', descriptionFa: 'کمد دو در با دسته‌های فلزی', defaultColor: '#8a5a3b', size: [1.8, 0.62, 2.1] },
  { id: 'nightstand', type: 'nightstand', nameFa: 'پاتختی', categoryFa: 'اتاق خواب', descriptionFa: 'میز کوچک کنار تخت', defaultColor: '#96603a', size: [0.52, 0.42, 0.52] },
  { id: 'desk', type: 'desk', nameFa: 'میز تحریر', categoryFa: 'اتاق خواب', descriptionFa: 'میز کار با نمایشگر', defaultColor: '#7d5233', size: [1.4, 0.68, 1.05] },
  { id: 'floorLamp', type: 'floorLamp', nameFa: 'چراغ ایستاده', categoryFa: 'دکور', descriptionFa: 'نور گرم برای گوشه اتاق', defaultColor: '#3f4a44', size: [0.38, 0.38, 1.62] },
  { id: 'plant', type: 'plant', nameFa: 'گلدان تزئینی', categoryFa: 'دکور', descriptionFa: 'گلدان سفالی با برگ‌های سبز', defaultColor: '#b5654d', size: [0.42, 0.42, 1.15] },
  { id: 'rug', type: 'rug', nameFa: 'فرش ایرانی', categoryFa: 'دکور', descriptionFa: 'فرش با نقش لوزی سنتی', defaultColor: '#9b3b32', size: [2.6, 1.85, 0.04] },
  { id: 'bathtub', type: 'bathtub', nameFa: 'وان حمام', categoryFa: 'حمام', descriptionFa: 'وان سرامیکی سفید', defaultColor: '#eef2f0', size: [1.72, 0.78, 0.6] },
  { id: 'toilet', type: 'toilet', nameFa: 'توالت فرنگی', categoryFa: 'حمام', descriptionFa: 'توالت سرامیکی با مخزن', defaultColor: '#f2f4f3', size: [0.48, 0.68, 0.78] },
  { id: 'sink', type: 'sink', nameFa: 'روشویی', categoryFa: 'حمام', descriptionFa: 'کابینت روشویی با سینک سرامیکی', defaultColor: '#7fb3a8', size: [0.95, 0.52, 0.88] },
  { id: 'mirror', type: 'mirror', nameFa: 'آینه قدی', categoryFa: 'حمام', descriptionFa: 'آینه با قاب چوبی و پایه', defaultColor: '#8a5a3b', size: [0.82, 0.14, 1.42] },
  { id: 'shower', type: 'shower', nameFa: 'کابین دوش', categoryFa: 'حمام', descriptionFa: 'دوش شیشه‌ای با قاب تیره', defaultColor: '#33565e', size: [0.92, 0.92, 2.0] },
];

const BY_ID = new Map<FurnitureType, CatalogItem>(CATALOG.map((c) => [c.id, c]));

export function getCatalogItem(id: FurnitureType): CatalogItem {
  const item = BY_ID.get(id);
  if (!item) throw new Error(`آیتم کاتالوگ یافت نشد: ${id}`);
  return item;
}

export const CATEGORIES = ['همه', ...Array.from(new Set(CATALOG.map((c) => c.categoryFa)))];

/** پالت رنگ مبلمان و دکور */
export const FURNITURE_COLORS: { hex: string; labelFa: string }[] = [
  { hex: '#b5654d', labelFa: 'سفالی' },
  { hex: '#9b3b32', labelFa: 'قرمز ایرانی' },
  { hex: '#7a8b6f', labelFa: 'سبز مریم‌گلی' },
  { hex: '#40513f', labelFa: 'سبز جنگلی' },
  { hex: '#d9c7a7', labelFa: 'کرم' },
  { hex: '#e8ddc9', labelFa: 'استخوانی' },
  { hex: '#5b7a99', labelFa: 'آبی خاکستری' },
  { hex: '#31485f', labelFa: 'سرمه‌ای' },
  { hex: '#8a5a3b', labelFa: 'گردویی' },
  { hex: '#4a3a2f', labelFa: 'قهوه‌ای تیره' },
  { hex: '#c9a24b', labelFa: 'طلایی' },
  { hex: '#3f3f46', labelFa: 'دودی' },
];

export const WALL_COLORS: { hex: string; labelFa: string }[] = [
  { hex: '#f3e9d7', labelFa: 'کرم گرم' },
  { hex: '#efe6da', labelFa: 'استخوانی' },
  { hex: '#e2dbc8', labelFa: 'بژ' },
  { hex: '#cfd4c7', labelFa: 'سبز کم‌رنگ' },
  { hex: '#c3d2d6', labelFa: 'آبی کم‌رنگ' },
  { hex: '#e8cfc0', labelFa: 'هلویی' },
  { hex: '#dfeeea', labelFa: 'نعنایی روشن' },
  { hex: '#ffffff', labelFa: 'سفید' },
  { hex: '#b7a98f', labelFa: 'خاکی' },
  { hex: '#7d8b74', labelFa: 'سبز زیتونی' },
];

export const FLOOR_COLORS: { hex: string; labelFa: string }[] = [
  { hex: '#b07d4f', labelFa: 'بلوطی روشن' },
  { hex: '#8a5a3b', labelFa: 'گردویی' },
  { hex: '#6f4630', labelFa: 'گردویی تیره' },
  { hex: '#c8a06a', labelFa: 'چوب روشن' },
  { hex: '#d8d3c8', labelFa: 'سنگ خاکستری' },
  { hex: '#bcd8d2', labelFa: 'کاشی فیروزه‌ای' },
  { hex: '#9b3b32', labelFa: 'فرش قرمز' },
  { hex: '#40513f', labelFa: 'موکت سبز' },
  { hex: '#31485f', labelFa: 'موکت سرمه‌ای' },
  { hex: '#e8e2d5', labelFa: 'مرمر روشن' },
];

export const CURTAIN_COLORS: { hex: string; labelFa: string }[] = [
  { hex: '#a8503c', labelFa: 'سفالی' },
  { hex: '#c9a24b', labelFa: 'طلایی' },
  { hex: '#7a8b6f', labelFa: 'سبز مریم‌گلی' },
  { hex: '#e8ddc9', labelFa: 'کرم' },
  { hex: '#5b7a99', labelFa: 'آبی خاکستری' },
  { hex: '#8a4b6e', labelFa: 'ارغوانی' },
  { hex: '#f3ead9', labelFa: 'شیری' },
  { hex: '#4a3a2f', labelFa: 'قهوه‌ای' },
];
