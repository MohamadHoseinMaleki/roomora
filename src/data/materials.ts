import type {
  FloorMaterialId,
  LightingPresetId,
  WallMaterialId,
} from '../types';
import type { PatternKind } from '../lib/textures';

/**
 * کاتالوگ متریال رومورا — Task 004 (Agent 04: Yousef)
 *
 * این فایل منبع واحد حقیقتِ گزینه‌های متریال برای UI و موتور سه‌بعدی است.
 * هر گزینه یک جفت (جنس + رنگ) تعریف می‌کند تا Agent 02 بتواند بدون شناختن
 * پالت‌های پراکنده، مستقیم از همین کاتالوگ مصرف کند:
 *   wall  -> RoomConfig.wallMaterial + RoomConfig.wallColor
 *   floor -> RoomConfig.floorMaterial + RoomConfig.floorColor
 *   curtain -> RoomConfig.curtainColor
 *   lighting -> RoomConfig.lighting
 *
 * قرارداد کامل در docs/ASSET-CATALOG.md آمده است.
 */

export interface MaterialSwatchOption {
  id: string;
  labelFa: string;
  hex: string;
}

/* ------------------------------------------------------------------ */
/* دیوار                                                               */
/* ------------------------------------------------------------------ */

export interface WallMaterialOption extends MaterialSwatchOption {
  pattern: PatternKind;
  roughness: number;
  finishFa: string;
}

/** ۸ رنگ دیوار مصوب MVP */
export const WALL_MATERIAL_OPTIONS: WallMaterialOption[] = [
  { id: 'wall-white', labelFa: 'سفید', hex: '#ffffff', pattern: 'plain', roughness: 0.92, finishFa: 'مات' },
  { id: 'wall-warm-white', labelFa: 'سفید گرم', hex: '#f6f0e4', pattern: 'plain', roughness: 0.92, finishFa: 'مات' },
  { id: 'wall-beige', labelFa: 'بژ', hex: '#dfd2b8', pattern: 'plain', roughness: 0.9, finishFa: 'مات' },
  { id: 'wall-light-gray', labelFa: 'خاکستری روشن', hex: '#d8d8d5', pattern: 'plain', roughness: 0.9, finishFa: 'مات' },
  { id: 'wall-dark-gray', labelFa: 'خاکستری تیره', hex: '#6e6e6b', pattern: 'plain', roughness: 0.88, finishFa: 'مات' },
  { id: 'wall-olive', labelFa: 'زیتونی', hex: '#8b8c6d', pattern: 'plain', roughness: 0.9, finishFa: 'مات' },
  { id: 'wall-blue', labelFa: 'آبی', hex: '#93a9be', pattern: 'plain', roughness: 0.88, finishFa: 'نیمه‌مات' },
  { id: 'wall-terracotta', labelFa: 'سفالی', hex: '#b5654d', pattern: 'plain', roughness: 0.9, finishFa: 'مات' },
];

/** جنس‌های ساختاری دیوار (جدا از رنگ؛ در UI کنار رنگ انتخاب می‌شوند) */
export const WALL_STRUCTURE_OPTIONS: { id: WallMaterialId; labelFa: string }[] = [
  { id: 'plain', labelFa: 'ساده و مات' },
  { id: 'brick', labelFa: 'آجر سنتی' },
  { id: 'panel', labelFa: 'پنل چوبی عمودی' },
  { id: 'tile', labelFa: 'کاشی سرامیکی' },
  { id: 'stone', labelFa: 'دیوارپوش سنگ طبیعی' },
];

/* ------------------------------------------------------------------ */
/* کاغذدیواری — Task 008                                               */
/* ------------------------------------------------------------------ */

export interface WallpaperOption {
  id: string;
  labelFa: string;
  hex: string;
  /** روی RoomConfig.wallMaterial ست می‌شود */
  material: WallMaterialId;
  pattern: PatternKind;
  texturePath: string;
}

/** چهار طرح کاغذدیواری؛ انتخاب هر کدام جنس + رنگ زمینه را با هم ست می‌کند */
export const WALLPAPER_OPTIONS: WallpaperOption[] = [
  { id: 'wallpaper-damask-cream', labelFa: 'داماسک کرم طلایی', hex: '#e9dfc8', material: 'wallpaperDamask', pattern: 'damask', texturePath: '/textures/materials/wallpaper-damask-cream.jpg' },
  { id: 'wallpaper-damask-terracotta', labelFa: 'داماسک سفالی', hex: '#c98a6b', material: 'wallpaperDamask', pattern: 'damask', texturePath: '/textures/materials/wallpaper-damask-terracotta.jpg' },
  { id: 'wallpaper-floral-sage', labelFa: 'گلدار سبز مریم‌گلی', hex: '#b7c0ac', material: 'wallpaperFloral', pattern: 'wallpaperFloral', texturePath: '/textures/materials/wallpaper-floral-sage.jpg' },
  { id: 'wallpaper-geo-blue', labelFa: 'هندسی آبی خاکستری', hex: '#a9b7c7', material: 'wallpaperGeo', pattern: 'wallpaperGeo', texturePath: '/textures/materials/wallpaper-geo-blue.jpg' },
];

/* ------------------------------------------------------------------ */
/* کف‌پوش                                                             */
/* ------------------------------------------------------------------ */

export interface FlooringOption extends MaterialSwatchOption {
  material: FloorMaterialId;
  pattern: PatternKind;
  roughness: number;
  /** پیش‌نمایش بافت؛ فایل واقعی در public/textures/materials */
  texturePath: string;
}

/** ۶ کف‌پوش آماده مصوب MVP؛ انتخاب هر کدام جنس + رنگ را با هم ست می‌کند */
export const FLOORING_OPTIONS: FlooringOption[] = [
  { id: 'floor-light-wood', labelFa: 'چوب روشن', hex: '#c8a06a', material: 'wood', pattern: 'wood', roughness: 0.8, texturePath: '/textures/materials/floor-light-wood.jpg' },
  { id: 'floor-dark-wood', labelFa: 'چوب تیره', hex: '#6f4630', material: 'wood', pattern: 'wood', roughness: 0.75, texturePath: '/textures/materials/floor-dark-wood.jpg' },
  { id: 'floor-oak', labelFa: 'بلوطی (پارکت)', hex: '#a87c52', material: 'parquet', pattern: 'parquet', roughness: 0.8, texturePath: '/textures/materials/floor-oak.jpg' },
  { id: 'floor-marble', labelFa: 'مرمر', hex: '#cfc8b8', material: 'marble', pattern: 'marble', roughness: 0.3, texturePath: '/textures/materials/floor-marble.jpg' },
  { id: 'floor-light-ceramic', labelFa: 'سرامیک روشن', hex: '#e3e0d8', material: 'tile', pattern: 'tile', roughness: 0.35, texturePath: '/textures/materials/floor-light-ceramic.jpg' },
  { id: 'floor-dark-ceramic', labelFa: 'سرامیک تیره', hex: '#5c6663', material: 'tile', pattern: 'tile', roughness: 0.4, texturePath: '/textures/materials/floor-dark-ceramic.jpg' },
  // Task 008: سنگ طبیعی
  { id: 'floor-stone-travertine', labelFa: 'سنگ تراورتن کرم', hex: '#d8cbb2', material: 'stone', pattern: 'stone', roughness: 0.55, texturePath: '/textures/materials/floor-stone-travertine.jpg' },
  { id: 'floor-stone-gray', labelFa: 'سنگ خاکستری', hex: '#9b9b96', material: 'stone', pattern: 'stone', roughness: 0.6, texturePath: '/textures/materials/floor-stone-gray.jpg' },
];

/* ------------------------------------------------------------------ */
/* پرده                                                               */
/* ------------------------------------------------------------------ */

/** ۵ رنگ پرده مصوب MVP */
export const CURTAIN_OPTIONS: MaterialSwatchOption[] = [
  { id: 'curtain-white', labelFa: 'سفید', hex: '#faf7f0' },
  { id: 'curtain-cream', labelFa: 'کرم', hex: '#e9dcc3' },
  { id: 'curtain-gray', labelFa: 'خاکستری', hex: '#9a9a98' },
  { id: 'curtain-beige', labelFa: 'بژ', hex: '#d8c6a5' },
  { id: 'curtain-dark-green', labelFa: 'سبز تیره', hex: '#33503f' },
];

/* ------------------------------------------------------------------ */
/* نورپردازی (نگاشت به پیش‌تنظیم‌های موجود Agent 02)                  */
/* ------------------------------------------------------------------ */

export interface LightingMaterialOption {
  id: string;
  labelFa: string;
  mapsTo: LightingPresetId;
}

/**
 * چهار گزینه نور مصوب؛ روی LightingPresetIdهای موجود سوار می‌شوند تا
 * قرارداد LIGHTING_PRESETS در data/lighting.ts دست‌نخورده بماند.
 */
export const LIGHTING_MATERIAL_OPTIONS: LightingMaterialOption[] = [
  { id: 'light-daylight', labelFa: 'نور روز', mapsTo: 'day' },
  { id: 'light-warm', labelFa: 'نور گرم', mapsTo: 'evening' },
  { id: 'light-neutral', labelFa: 'نور خنثی', mapsTo: 'bright' },
  { id: 'light-evening-mood', labelFa: 'حال‌وهوای شب', mapsTo: 'night' },
];

/* ------------------------------------------------------------------ */
/* حمام — گزینه‌های محدود MVP                                         */
/* ------------------------------------------------------------------ */

export interface BathroomTileOption extends MaterialSwatchOption {
  texturePath: string;
}

/** کاشی کف حمام: فقط ۳ گزینه */
export const BATHROOM_FLOOR_TILES: BathroomTileOption[] = [
  { id: 'bath-floor-mint', labelFa: 'نعنایی روشن', hex: '#bfe0d8', texturePath: '/textures/materials/bath-floor-mint.jpg' },
  { id: 'bath-floor-warm', labelFa: 'سفید گرم', hex: '#ede9e0', texturePath: '/textures/materials/bath-floor-warm.jpg' },
  { id: 'bath-floor-gray', labelFa: 'خاکستری', hex: '#66706d', texturePath: '/textures/materials/bath-floor-gray.jpg' },
];

/** کاشی دیوار حمام: فقط ۳ گزینه */
export const BATHROOM_WALL_TILES: BathroomTileOption[] = [
  { id: 'bath-wall-white', labelFa: 'سفید', hex: '#f4f6f5', texturePath: '/textures/materials/bath-wall-white.jpg' },
  { id: 'bath-wall-mint', labelFa: 'نعنایی', hex: '#ddeee8', texturePath: '/textures/materials/bath-wall-mint.jpg' },
  { id: 'bath-wall-blue', labelFa: 'آبی خاکستری', hex: '#b9cbd2', texturePath: '/textures/materials/bath-wall-blue.jpg' },
];

/**
 * پرداخت (فینیش) وسایل حمام؛ روی همه نمونه‌های آن نوع وسیله در صحنه اعمال
 * می‌شود (رنگ بدنه روشویی، قاب دوش، قاب آینه). توالت و وان ثابت سفید می‌مانند.
 */
export const BATHROOM_FIXTURE_FINISHES: {
  targetType: 'sink' | 'shower' | 'mirror' | 'bathroomCabinet';
  labelFa: string;
  options: MaterialSwatchOption[];
}[] = [
  {
    targetType: 'sink',
    labelFa: 'روشویی',
    options: [
      { id: 'sink-mint', labelFa: 'فیروزه‌ای مات', hex: '#7fb3a8' },
      { id: 'sink-warm-white', labelFa: 'سفید گرم', hex: '#e8e2d5' },
      { id: 'sink-navy', labelFa: 'سرمه‌ای', hex: '#31485f' },
    ],
  },
  {
    targetType: 'shower',
    labelFa: 'قاب دوش',
    options: [
      { id: 'shower-teal-dark', labelFa: 'سبز نفتی', hex: '#33565e' },
      { id: 'shower-graphite', labelFa: 'گرافیتی', hex: '#3f3f46' },
      { id: 'shower-brass', labelFa: 'برنجی', hex: '#c9a24b' },
    ],
  },
  {
    targetType: 'mirror',
    labelFa: 'قاب آینه',
    options: [
      { id: 'mirror-wood', labelFa: 'چوب گردویی', hex: '#8a5a3b' },
      { id: 'mirror-gold', labelFa: 'طلایی', hex: '#c9a24b' },
      { id: 'mirror-dark', labelFa: 'دودی', hex: '#3f3f46' },
    ],
  },
  {
    targetType: 'bathroomCabinet',
    labelFa: 'کابینت حمام',
    options: [
      { id: 'bath-cabinet-walnut', labelFa: 'گردویی', hex: '#8a5a3b' },
      { id: 'bath-cabinet-white', labelFa: 'سفید گرم', hex: '#e8e2d5' },
      { id: 'bath-cabinet-navy', labelFa: 'سرمه‌ای', hex: '#31485f' },
    ],
  },
];

/** نور حمام: فقط نور خنثی (روشن) یا گرم (عصرگاهی) */
export const BATHROOM_LIGHTING_OPTIONS: { id: LightingPresetId; labelFa: string; descriptionFa: string }[] = [
  { id: 'bright', labelFa: 'نور خنثی روشن', descriptionFa: 'مناسب حمام و آرایش' },
  { id: 'evening', labelFa: 'نور گرم', descriptionFa: 'فضای آرام و عصرگاهی' },
];

/* ------------------------------------------------------------------ */
/* خروجی‌های سازگار با کد قبلی (WALL_COLORS و...)                     */
/* ------------------------------------------------------------------ */

/** پالت رنگ دیوار برای SwatchGrid — همان ۸ گزینه مصوب */
export const WALL_COLORS: MaterialSwatchOption[] = WALL_MATERIAL_OPTIONS.map(
  ({ hex, labelFa }) => ({ id: hex, labelFa, hex }),
);

/** پالت رنگ کف برای SwatchGrid — همان ۶ کف‌پوش مصوب */
export const FLOOR_COLORS: MaterialSwatchOption[] = FLOORING_OPTIONS.map(
  ({ hex, labelFa }) => ({ id: hex, labelFa, hex }),
);

/** پالت رنگ پرده برای SwatchGrid — همان ۵ گزینه مصوب */
export const CURTAIN_COLORS: MaterialSwatchOption[] = CURTAIN_OPTIONS.map(
  ({ hex, labelFa }) => ({ id: hex, labelFa, hex }),
);
