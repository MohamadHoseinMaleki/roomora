import type { FurnitureType, SizeTuple } from '../types';

/**
 * کاتالوگ دارایی رومورا — Task 004 (Agent 04: Yousef)
 *
 * منبع واحد حقیقتِ دارایی‌های سه‌بعدی. UI (ControlPanel) و موتور سه‌بعدی
 * (FurnitureModel) هر دو از همین داده مصرف می‌کنند؛ Agent 02 برای اتصال
 * دارایی جدید فقط یک رکورد اینجا اضافه می‌کند (قرارداد: docs/ASSET-CATALOG.md).
 *
 * قواعد فایل‌های GLB:
 * - واحد متر، مبدأ روی کف و مرکز footprint، جهت پیش‌فرض رو به +Z.
 * - نام فایل سمتیک رومورا در public/models/kenney-furniture/<assetId>.glb
 * - بندانگشتی متناظر در public/thumbnails/kenney-furniture/<assetId>.png
 *
 * دارایی‌های Kenney با مجوز CC0-1.0 از کیت Furniture Kit گرفته شده‌اند و
 * هش SHA-256 هر فایل هنگام ورود به مخزن با منبع مقایسه شده است
 * (جزئیات در docs/ASSET-CATALOG.md).
 */

export type AssetFormat = 'glb' | 'procedural';
export type AssetFitBy = 'height' | 'width';

export interface AssetLicenseInfo {
  spdx: string;
  authorFa: string;
  sourceNameFa: string;
  sourceUrl: string;
  licenseUrl: string;
  attributionRequired: boolean;
  notesFa: string;
}

const KENNEY_CC0: AssetLicenseInfo = {
  spdx: 'CC0-1.0',
  authorFa: 'Kenney',
  sourceNameFa: 'Kenney Furniture Kit',
  sourceUrl: 'https://kenney.nl/assets/furniture-kit',
  licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
  attributionRequired: false,
  notesFa: 'استفاده، تغییر و انتشار آزاد (تجاری و شخصی)؛ ذکر منبع الزامی نیست.',
};

const ROOMORA_PROCEDURAL: AssetLicenseInfo = {
  spdx: 'Proprietary-Roomora',
  authorFa: 'Roomora',
  sourceNameFa: 'مدل رویه‌ای داخلی رومورا',
  sourceUrl: '',
  licenseUrl: '',
  attributionRequired: false,
  notesFa: 'با پرمیتیوهای Three.js داخل همین مخزن ساخته شده است.',
};

const VINISH_CC_BY: AssetLicenseInfo = {
  spdx: 'CC-BY-4.0',
  authorFa: 'vinish.dev',
  sourceNameFa: 'Low Poly Wardrobe — Vinish.Dev',
  sourceUrl: 'https://vinish.dev/free-3d-models/low-poly-furniture',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  attributionRequired: true,
  notesFa: '"Low Poly Wardrobe" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0 — استفاده تجاری مجاز با ذکر منبع؛ منبع در README و docs/ASSET-CATALOG.md ثبت شده است.',
};

export interface AssetCatalogEntry {
  /** شناسه نوع مبلمان در رومورا (همان FurnitureType) */
  id: FurnitureType;
  /** شناسه فایل دارایی؛ برابر id برای آیتم‌های اصلی */
  assetId: string;
  nameFa: string;
  categoryFa: string;
  descriptionFa: string;
  format: AssetFormat;
  /** مسیر عمومی GLB؛ برای مدل رویه‌ای null */
  assetPath: string | null;
  thumbnailPath: string | null;
  /** نام فایل اصلی در منبع (ردیابی منشأ) */
  sourceFile: string | null;
  fileSizeBytes: number | null;
  triangles: number | null;
  /** ابعاد هدف در صحنه، متر: [عرض x، عمق z، ارتفاع y] */
  sizeMeters: SizeTuple;
  defaultColor: string;
  /** بعد لنگر برای نرمال‌سازی یکنواخت GLB */
  fitBy: AssetFitBy;
  /** نام متریال‌های GLB که با رنگ آیتم رنگ می‌شوند */
  tintMaterials: string[];
  /** نام متریال‌هایی که هنگام روشنبودن چراغ می‌درخشند */
  glowMaterials?: string[];
  /** اصلاح چرخش فایل منبع نسبت به جهت قراردادی رو به +Z (درجه) */
  rotationOffsetY?: number;
  /** ضریب مقیاس اضافی پس از fit (پیش‌فرض ۱) */
  displayScale?: number;
  license: AssetLicenseInfo;
  /**
   * Task 008 — استاندارد Placeholder: وقتی GLB مناسب در دسترس نیست،
   * مدل رویه‌ای فعلی «جایگزین موقت استاندارد» محسوب می‌شود و باید این
   * مشخصات را داشته باشد: ابعاد واقعی (تلرانس ۵ سانتی‌متر)، مبدأ کف-مرکز،
   * جهت +Z، متریال‌های قابل رنگ (tintMaterials)، بودجه مثلث زیر ۵۰۰۰.
   */
  placeholder?: boolean;
  /** دلیل Placeholder بودن و معیار جایگزینی با GLB نهایی */
  placeholderReasonFa?: string;
  /** available = در صحنه رندر می‌شود؛ missing-glb = فعلاً رویه‌ای، GLB در library هست یا نیست */
  status: 'available' | 'missing-glb';
  /** بارگذاری تنبل هنگام اولین استفاده در صحنه */
  lazy: boolean;
}

const MODEL = (assetId: string) => `/models/kenney-furniture/${assetId}.glb`;
const THUMB = (assetId: string) => `/thumbnails/kenney-furniture/${assetId}.png`;
const THUMB_THIRD_PARTY = (assetId: string) => `/thumbnails/third-party/${assetId}.png`;

export const ASSET_CATALOG: AssetCatalogEntry[] = [
  {
    id: 'sofa', assetId: 'sofa', nameFa: 'مبل راحتی دو نفره', categoryFa: 'نشیمن',
    descriptionFa: 'مبل اصلی برای استراحت و پذیرایی', format: 'glb',
    assetPath: MODEL('sofa'), thumbnailPath: THUMB('sofa'), sourceFile: 'loungeSofa.glb',
    fileSizeBytes: 11680, triangles: 128, sizeMeters: [2.2, 0.95, 1.05],
    defaultColor: '#e8a183', fitBy: 'height', tintMaterials: ['carpet'],
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  {
    id: 'armchair', assetId: 'armchair', nameFa: 'مبل تک‌نفره', categoryFa: 'نشیمن',
    descriptionFa: 'صندلی راحتی برای گوشه دنج اتاق', format: 'glb',
    assetPath: MODEL('armchair'), thumbnailPath: THUMB('armchair'), sourceFile: 'loungeChair.glb',
    fileSizeBytes: 11680, triangles: 128, sizeMeters: [1.05, 0.9, 1.0],
    defaultColor: '#7a8b6f', fitBy: 'height', tintMaterials: ['carpet'],
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  {
    id: 'coffeeTable', assetId: 'coffee-table', nameFa: 'میز جلو مبلی', categoryFa: 'نشیمن',
    descriptionFa: 'میز چوبی میان مبل‌ها', format: 'glb',
    assetPath: MODEL('coffee-table'), thumbnailPath: THUMB('coffee-table'), sourceFile: 'tableCoffee.glb',
    fileSizeBytes: 10032, triangles: 124, sizeMeters: [1.3, 0.8, 0.46],
    defaultColor: '#8a5a3b', fitBy: 'height', tintMaterials: ['wood'],
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  {
    id: 'tvConsole', assetId: 'tv-console', nameFa: 'کنسول تلویزیون', categoryFa: 'نشیمن',
    descriptionFa: 'به همراه نمایشگر دیواری', format: 'procedural',
    assetPath: null, thumbnailPath: null, sourceFile: null,
    fileSizeBytes: null, triangles: null, sizeMeters: [1.8, 0.45, 1.55],
    defaultColor: '#6b4630', fitBy: 'height', tintMaterials: [],
    license: ROOMORA_PROCEDURAL, status: 'missing-glb', lazy: false,
    placeholder: true,
    placeholderReasonFa: 'GLB یکپارچه کنسول+تلویزیون در کیت نیست؛ tv و tvStand جدا در کاتالوگ‌اند. جایگزینی: ترکیب GLB tvStand+tv پس از تأیید Agent 02.',
  },
  {
    id: 'bookshelf', assetId: 'bookshelf', nameFa: 'کتابخانه چوبی', categoryFa: 'نشیمن',
    descriptionFa: 'قفسه کتاب با طبقه‌های چوبی', format: 'glb',
    assetPath: MODEL('bookshelf'), thumbnailPath: THUMB('bookshelf'), sourceFile: 'bookcaseOpen.glb',
    fileSizeBytes: 22332, triangles: 320, sizeMeters: [0.95, 0.45, 1.9],
    defaultColor: '#7d5233', fitBy: 'height', tintMaterials: ['wood'],
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  {
    id: 'diningTable', assetId: 'dining-table', nameFa: 'میز ناهارخوری', categoryFa: 'نشیمن',
    descriptionFa: 'میز شش نفره چوبی', format: 'glb',
    assetPath: MODEL('dining-table'), thumbnailPath: THUMB('dining-table'), sourceFile: 'table.glb',
    fileSizeBytes: 9980, triangles: 120, sizeMeters: [1.95, 1.05, 0.76],
    defaultColor: '#8a5a3b', fitBy: 'height', tintMaterials: ['wood'],
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  {
    id: 'chair', assetId: 'chair', nameFa: 'صندلی ناهارخوری', categoryFa: 'نشیمن',
    descriptionFa: 'صندلی چوبی با نشیمن نرم', format: 'glb',
    assetPath: MODEL('chair'), thumbnailPath: THUMB('chair'), sourceFile: 'chairCushion.glb',
    fileSizeBytes: 15152, triangles: 196, sizeMeters: [0.44, 0.44, 0.92],
    defaultColor: '#a06a42', fitBy: 'height', tintMaterials: ['carpet'],
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  {
    id: 'bed', assetId: 'bed', nameFa: 'تخت دونفره', categoryFa: 'اتاق خواب',
    descriptionFa: 'تخت با روتختی و بالش', format: 'glb',
    assetPath: MODEL('bed'), thumbnailPath: THUMB('bed'), sourceFile: 'bedDouble.glb',
    fileSizeBytes: 27832, triangles: 264, sizeMeters: [1.8, 2.25, 0.78],
    defaultColor: '#7a8b6f', fitBy: 'height', tintMaterials: ['carpet'], rotationOffsetY: 90,
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  {
    id: 'wardrobe', assetId: 'wardrobe', nameFa: 'کمد لباس', categoryFa: 'اتاق خواب',
    descriptionFa: 'کمد دو در بلند؛ درها رنگ‌پذیر', format: 'glb',
    assetPath: '/models/third-party/wardrobe.glb', thumbnailPath: THUMB_THIRD_PARTY('wardrobe'), sourceFile: 'low-poly-wardrobe.glb',
    fileSizeBytes: 23040, triangles: 372, sizeMeters: [1.04, 0.65, 2.0],
    defaultColor: '#a9c6a4', fitBy: 'height', tintMaterials: ['Paint_Sage'],
    license: VINISH_CC_BY, status: 'available', lazy: true,
  },
  {
    id: 'nightstand', assetId: 'nightstand', nameFa: 'پاتختی', categoryFa: 'اتاق خواب',
    descriptionFa: 'میز کوچک کنار تخت', format: 'procedural',
    assetPath: null, thumbnailPath: null, sourceFile: null,
    fileSizeBytes: null, triangles: null, sizeMeters: [0.52, 0.42, 0.52],
    defaultColor: '#96603a', fitBy: 'height', tintMaterials: [],
    license: ROOMORA_PROCEDURAL, status: 'missing-glb', lazy: false,
    placeholder: true,
    placeholderReasonFa: 'sideTableDrawers کیت نسبت ابعادی نامتناسب دارد؛ side-table رویه‌ای با ابعاد واقعی نگه داشته شد.',
  },
  {
    id: 'desk', assetId: 'desk', nameFa: 'میز تحریر', categoryFa: 'اتاق خواب',
    descriptionFa: 'میز کار ساده چوبی', format: 'glb',
    assetPath: MODEL('desk'), thumbnailPath: THUMB('desk'), sourceFile: 'desk.glb',
    fileSizeBytes: 18260, triangles: 198, sizeMeters: [1.4, 0.68, 0.8],
    defaultColor: '#8a5a3b', fitBy: 'width', tintMaterials: ['wood'],
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  {
    id: 'floorLamp', assetId: 'floor-lamp', nameFa: 'چراغ ایستاده', categoryFa: 'دکور',
    descriptionFa: 'نور گرم برای گوشه اتاق', format: 'glb',
    assetPath: MODEL('floor-lamp'), thumbnailPath: THUMB('floor-lamp'), sourceFile: 'lampRoundFloor.glb',
    fileSizeBytes: 7740, triangles: 76, sizeMeters: [0.38, 0.38, 1.62],
    defaultColor: '#3f4a44', fitBy: 'height', tintMaterials: [], glowMaterials: ['lamp'],
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  {
    id: 'plant', assetId: 'plant', nameFa: 'گلدان تزئینی', categoryFa: 'دکور',
    descriptionFa: 'گلدان با برگ‌های سبز', format: 'glb',
    assetPath: MODEL('plant'), thumbnailPath: THUMB('plant'), sourceFile: 'pottedPlant.glb',
    fileSizeBytes: 8536, triangles: 60, sizeMeters: [0.42, 0.42, 1.15],
    defaultColor: '#b5654d', fitBy: 'height', tintMaterials: [],
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  {
    id: 'rug', assetId: 'rug-patterned', nameFa: 'فرش ایرانی', categoryFa: 'دکور',
    descriptionFa: 'فرش با نقش لوزی سنتی (مدل رویه‌ای؛ نسخه ساده GLB در library)', format: 'procedural',
    assetPath: null, thumbnailPath: null, sourceFile: null,
    fileSizeBytes: null, triangles: null, sizeMeters: [2.6, 1.85, 0.04],
    defaultColor: '#9b3b32', fitBy: 'height', tintMaterials: [],
    license: ROOMORA_PROCEDURAL, status: 'missing-glb', lazy: false,
    placeholder: true,
    placeholderReasonFa: 'نسخه GLB ساده (rugPlain) جدا در کاتالوگ است؛ فرش فعلی نقش سنتی ایرانی دارد و تا یافتن GLB نقش‌دار نگه داشته می‌شود.',
  },
  {
    id: 'bathtub', assetId: 'bathtub', nameFa: 'وان حمام', categoryFa: 'حمام',
    descriptionFa: 'وان سرامیکی سفید', format: 'glb',
    assetPath: MODEL('bathtub'), thumbnailPath: THUMB('bathtub'), sourceFile: 'bathtub.glb',
    fileSizeBytes: 44384, triangles: 602, sizeMeters: [1.72, 0.82, 0.62],
    defaultColor: '#eef2f0', fitBy: 'width', tintMaterials: ['carpetWhite'],
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  {
    id: 'toilet', assetId: 'toilet', nameFa: 'توالت فرنگی', categoryFa: 'حمام',
    descriptionFa: 'توالت سرامیکی با مخزن', format: 'glb',
    assetPath: MODEL('toilet'), thumbnailPath: THUMB('toilet'), sourceFile: 'toilet.glb',
    fileSizeBytes: 21984, triangles: 232, sizeMeters: [0.7, 0.7, 0.85],
    defaultColor: '#f2f4f3', fitBy: 'height', tintMaterials: ['carpetWhite'],
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  {
    id: 'sink', assetId: 'sink', nameFa: 'روشویی', categoryFa: 'حمام',
    descriptionFa: 'روشویی پایه‌دار سرامیکی', format: 'glb',
    assetPath: MODEL('sink'), thumbnailPath: THUMB('sink'), sourceFile: 'bathroomSink.glb',
    fileSizeBytes: 28360, triangles: 316, sizeMeters: [0.95, 0.52, 0.95],
    defaultColor: '#7fb3a8', fitBy: 'height', tintMaterials: ['carpetWhite'],
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  {
    id: 'mirror', assetId: 'mirror', nameFa: 'آینه قدی', categoryFa: 'حمام',
    descriptionFa: 'آینه با قاب چوبی و پایه', format: 'procedural',
    assetPath: null, thumbnailPath: null, sourceFile: null,
    fileSizeBytes: null, triangles: null, sizeMeters: [0.82, 0.14, 1.42],
    defaultColor: '#8a5a3b', fitBy: 'height', tintMaterials: [],
    license: ROOMORA_PROCEDURAL, status: 'missing-glb', lazy: false,
    placeholder: true,
    placeholderReasonFa: 'GLB کیت آینه دیواری کوچک است (mirrorWall جدا اضافه شد)؛ آینه قدی پایه‌دار GLB ندارد.',
  },
  {
    id: 'shower', assetId: 'shower', nameFa: 'کابین دوش', categoryFa: 'حمام',
    descriptionFa: 'دوش شیشه‌ای با قاب فلزی', format: 'glb',
    assetPath: MODEL('shower'), thumbnailPath: THUMB('shower'), sourceFile: 'shower.glb',
    fileSizeBytes: 64984, triangles: 810, sizeMeters: [1.0, 1.0, 2.0],
    defaultColor: '#33565e', fitBy: 'height', tintMaterials: ['metal'],
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  // ---- Task 008: دارایی‌های ارتقایافته از Library به کاتالوگ مبلمان ----
  {
    id: 'tv', assetId: 'tv-modern', nameFa: 'تلویزیون مدرن', categoryFa: 'نشیمن',
    descriptionFa: 'نمایشگر تخت مدرن با پایه کوتاه', format: 'glb',
    assetPath: MODEL('tv-modern'), thumbnailPath: THUMB('tv-modern'), sourceFile: 'televisionModern.glb',
    fileSizeBytes: 7428, triangles: 72, sizeMeters: [1.3, 0.1, 0.85],
    defaultColor: '#14181d', fitBy: 'height', tintMaterials: [], rotationOffsetY: 180,
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  {
    id: 'tvStand', assetId: 'tv-stand', nameFa: 'میز تلویزیون', categoryFa: 'نشیمن',
    descriptionFa: 'کنسول چوبی زیر تلویزیون', format: 'glb',
    assetPath: MODEL('tv-stand'), thumbnailPath: THUMB('tv-stand'), sourceFile: 'cabinetTelevision.glb',
    fileSizeBytes: 13092, triangles: 154, sizeMeters: [1.7, 0.5, 0.55],
    defaultColor: '#6b4630', fitBy: 'width', tintMaterials: ['wood'],
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  {
    id: 'tableLamp', assetId: 'table-lamp', nameFa: 'چراغ رومیزی', categoryFa: 'دکور',
    descriptionFa: 'چراغ کوچک برای میز، پاتختی و کنسول', format: 'glb',
    assetPath: MODEL('table-lamp'), thumbnailPath: THUMB('table-lamp'), sourceFile: 'lampRoundTable.glb',
    fileSizeBytes: 7744, triangles: 76, sizeMeters: [0.3, 0.3, 0.6],
    defaultColor: '#3f4a44', fitBy: 'height', tintMaterials: [], glowMaterials: ['lamp'],
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  {
    id: 'rugPlain', assetId: 'rug', nameFa: 'فرش ساده', categoryFa: 'دکور',
    descriptionFa: 'فرش تک‌رنگ بدون نقش (جایگزین سبک مدرن)', format: 'glb',
    assetPath: MODEL('rug'), thumbnailPath: THUMB('rug'), sourceFile: 'rugRectangle.glb',
    fileSizeBytes: 3212, triangles: 28, sizeMeters: [2.4, 1.7, 0.03],
    defaultColor: '#b5654d', fitBy: 'width', tintMaterials: ['carpet'],
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  {
    id: 'roundTable', assetId: 'round-table', nameFa: 'میز گرد', categoryFa: 'نشیمن',
    descriptionFa: 'میز گرد کوچک برای گفتگو یا کنار مبل', format: 'glb',
    assetPath: MODEL('round-table'), thumbnailPath: THUMB('round-table'), sourceFile: 'tableRound.glb',
    fileSizeBytes: 7840, triangles: 80, sizeMeters: [0.9, 0.9, 0.73],
    defaultColor: '#8a5a3b', fitBy: 'height', tintMaterials: ['wood'],
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  {
    id: 'sideTable', assetId: 'side-table', nameFa: 'میز عسلی', categoryFa: 'نشیمن',
    descriptionFa: 'میز باریک کنار مبل یا صندلی', format: 'glb',
    assetPath: MODEL('side-table'), thumbnailPath: THUMB('side-table'), sourceFile: 'sideTable.glb',
    fileSizeBytes: 10520, triangles: 118, sizeMeters: [0.55, 0.45, 0.77],
    defaultColor: '#96603a', fitBy: 'height', tintMaterials: ['wood'],
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  {
    id: 'bathroomCabinet', assetId: 'bathroom-cabinet', nameFa: 'کابینت حمام', categoryFa: 'حمام',
    descriptionFa: 'کابینت کوچک زیر روشویی یا ذخیره‌سازی', format: 'glb',
    assetPath: MODEL('bathroom-cabinet'), thumbnailPath: THUMB('bathroom-cabinet'), sourceFile: 'bathroomCabinet.glb',
    fileSizeBytes: 7768, triangles: 64, sizeMeters: [0.7, 0.4, 0.78],
    defaultColor: '#8a5a3b', fitBy: 'height', tintMaterials: ['wood'],
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
  {
    id: 'mirrorWall', assetId: 'mirror-wall', nameFa: 'آینه دیواری حمام', categoryFa: 'حمام',
    descriptionFa: 'آینه کوچک بالای روشویی', format: 'glb',
    assetPath: MODEL('mirror-wall'), thumbnailPath: THUMB('mirror-wall'), sourceFile: 'bathroomMirror.glb',
    fileSizeBytes: 7660, triangles: 72, sizeMeters: [0.65, 0.08, 0.9],
    defaultColor: '#8a5a3b', fitBy: 'height', tintMaterials: ['wood'],
    license: KENNEY_CC0, status: 'available', lazy: true,
  },
];

const ASSET_BY_ID = new Map<FurnitureType, AssetCatalogEntry>(
  ASSET_CATALOG.map((e) => [e.id, e]),
);

export function getAssetEntry(id: FurnitureType): AssetCatalogEntry {
  const entry = ASSET_BY_ID.get(id);
  if (!entry) throw new Error(`دارایی کاتالوگ یافت نشد: ${id}`);
  return entry;
}

/* ------------------------------------------------------------------ */
/* کتابخانه دارایی‌های آماده ولی وصل‌نشده (برای Agent 02)             */
/* ------------------------------------------------------------------ */

export interface AssetLibraryEntry {
  assetId: string;
  nameFa: string;
  categoryFa: string;
  descriptionFa: string;
  assetPath: string;
  thumbnailPath: string;
  sourceFile: string;
  fileSizeBytes: number;
  triangles: number;
  license: AssetLicenseInfo;
  status: 'available';
  /** دلیل وصل‌نشدن به کاتالوگ مبلمان در Task 004 */
  wiringNoteFa: string;
}

export const ASSET_LIBRARY: AssetLibraryEntry[] = [
  { assetId: 'bench', nameFa: 'نیمکت چوبی', categoryFa: 'نشیمن', descriptionFa: 'نیمکت ساده بدون پشتی', assetPath: MODEL('bench'), thumbnailPath: THUMB('bench'), sourceFile: 'bench.glb', fileSizeBytes: 13128, triangles: 168, license: KENNEY_CC0, status: 'available', wiringNoteFa: 'نیازمند نوع مبلمان جدید در FurnitureType' },
  { assetId: 'books', nameFa: 'دسته کتاب', categoryFa: 'دکور', descriptionFa: 'چند کتاب روی هم برای دکور طبقه', assetPath: MODEL('books'), thumbnailPath: THUMB('books'), sourceFile: 'books.glb', fileSizeBytes: 7520, triangles: 62, license: KENNEY_CC0, status: 'available', wiringNoteFa: 'به‌عنوان دکور روی کتابخانه قابل استفاده آینده' },
  { assetId: 'pillow', nameFa: 'بالش بلند', categoryFa: 'اتاق خواب', descriptionFa: 'بالش تزئینی بلند', assetPath: MODEL('pillow'), thumbnailPath: THUMB('pillow'), sourceFile: 'pillowLong.glb', fileSizeBytes: 6128, triangles: 50, license: KENNEY_CC0, status: 'available', wiringNoteFa: 'جزئی از مدل تخت است؛ آیتم مستقل لازم ندارد' },
  { assetId: 'coat-rack', nameFa: 'جالباسی ایستاده', categoryFa: 'دکور', descriptionFa: 'جالباسی چوبی پایه‌دار', assetPath: MODEL('coat-rack'), thumbnailPath: THUMB('coat-rack'), sourceFile: 'coatRackStanding.glb', fileSizeBytes: 16776, triangles: 190, license: KENNEY_CC0, status: 'available', wiringNoteFa: 'نیازمند نوع مبلمان جدید در FurnitureType' },
];
