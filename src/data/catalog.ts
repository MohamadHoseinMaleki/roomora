import type { CatalogItem, FurnitureType } from '../types';
import { ASSET_CATALOG } from './assetCatalog';
import { CURTAIN_COLORS, FLOOR_COLORS, WALL_COLORS } from './materials';

export { CURTAIN_COLORS, FLOOR_COLORS, WALL_COLORS };

/**
 * کاتالوگ مبلمان رومورا — Task 004
 *
 * منبع داده ASSET_CATALOG در assetCatalog.ts است (دارایی GLB/رویه‌ای،
 * بندانگشتی، مجوز و ابعاد). این فایل فقط نمای مصرف UI/استور را می‌سازد تا
 * قرارداد قبلی (CATALOG, getCatalogItem, CATEGORIES) برای Agent 02 و بقیه
 * کد همچنان پایدار بماند. پالت‌های رنگ از materials.ts می‌آیند.
 */
export const CATALOG: CatalogItem[] = ASSET_CATALOG.map((entry) => ({
  id: entry.id,
  type: entry.id,
  nameFa: entry.nameFa,
  categoryFa: entry.categoryFa,
  descriptionFa: entry.descriptionFa,
  defaultColor: entry.defaultColor,
  size: entry.sizeMeters,
  assetPath: entry.assetPath,
  thumbnailPath: entry.thumbnailPath,
  assetFormat: entry.format,
}));

const BY_ID = new Map<FurnitureType, CatalogItem>(CATALOG.map((c) => [c.id, c]));

export function getCatalogItem(id: FurnitureType): CatalogItem {
  const item = BY_ID.get(id);
  if (!item) throw new Error(`آیتم کاتالوگ یافت نشد: ${id}`);
  return item;
}

export const CATEGORIES = ['همه', ...Array.from(new Set(CATALOG.map((c) => c.categoryFa)))];

/** پالت رنگ مبلمان و دکور (برای کارت آیتم انتخاب‌شده) */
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
