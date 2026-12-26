import type {
  BathroomOption,
  ColorOption,
  CurtainStyle,
  FloorMaterialOption,
  WallFinishOption,
} from '../contracts';

export const WALL_COLORS: ColorOption[] = [
  { id: 'alabaster', name: 'گچی گرم', hex: '#F3EFE8', undertone: 'خنثی گرم' },
  { id: 'sand_beige', name: 'بژ شنی', hex: '#E4D8C5', undertone: 'گرم طبیعی' },
  { id: 'sage_mist', name: 'مریم‌گلی ملایم', hex: '#CED7CD', undertone: 'سرد آرام' },
  { id: 'persian_teal', name: 'فیروزه‌ای کدر', hex: '#5D8186', undertone: 'عمیق ایرانی' },
  { id: 'terracotta_soft', name: 'خاکی آجری', hex: '#CFA084', undertone: 'گرم هنری' },
  { id: 'greige', name: 'گرژ معماری', hex: '#CBC6BC', undertone: 'خنثی مدرن' },
  { id: 'powder_blue', name: 'آبی ابری', hex: '#C6D4DD', undertone: 'روشن آرام' },
  { id: 'olive_stone', name: 'زیتونی سنگی', hex: '#A5A894', undertone: 'طبیعی' },
  { id: 'blush_clay', name: 'گلبهی مات', hex: '#DEC3B8', undertone: 'لطیف' },
  { id: 'charcoal_slate', name: 'ذغالی نرم', hex: '#4B4E52', undertone: 'دراماتیک' },
];

export const WALL_FINISHES: WallFinishOption[] = [
  {
    id: 'matte_plaster',
    name: 'گچ مات',
    description: 'سطح یکدست و بدون بازتاب، ایده‌آل برای فضاهای آرام ایرانی',
    sheenLabel: 'مات کامل',
    textureStyle: 'plaster',
  },
  {
    id: 'silk_paint',
    name: 'رنگ ابریشمی',
    description: 'لطافت ملایم با انعکاس کنترل‌شده نور طبیعی',
    sheenLabel: 'نیمه‌براق',
    textureStyle: 'smooth',
  },
  {
    id: 'microcement',
    name: 'میکروسمنت',
    description: 'بافت مینیمال و مدرن با سایه‌روشن‌های دست‌ساز',
    sheenLabel: 'مات بافت‌دار',
    textureStyle: 'subtle-grain',
  },
  {
    id: 'wallpaper_linen',
    name: 'کاغذ دیواری کتان',
    description: 'گرمای پارچه‌ای ظریف برای اتاق خواب و نشیمن دنج',
    sheenLabel: 'بافت نرم',
    textureStyle: 'linen',
  },
  {
    id: 'wood_slat',
    name: 'دیوارکوب چوب ترمو',
    description: 'شیارهای عمودی چوب برای تأکید روی دیوار کانونی',
    sheenLabel: 'چوب طبیعی',
    textureStyle: 'vertical-lines',
  },
  {
    id: 'brick_accent',
    name: 'آجر دکوراتیو',
    description: 'هویت معماری اصیل با حس گرمی و اصالت ایرانی',
    sheenLabel: 'زبر طبیعی',
    textureStyle: 'brick',
  },
];

export const FLOOR_MATERIALS: FloorMaterialOption[] = [
  {
    id: 'oak_parquet',
    name: 'پارکت بلوط روشن',
    description: 'رگه‌های گرم چوب بلوط مناسب فضاهای نورگیر',
    color: '#C8A57D',
    secondaryColor: '#B59066',
    pattern: 'planks',
    roughnessHint: 'نیمه‌مات',
  },
  {
    id: 'walnut_parquet',
    name: 'پارکت گردو',
    description: 'چوب تیره و باوقار برای پذیرایی‌های مجلل',
    color: '#7B5A3E',
    secondaryColor: '#664930',
    pattern: 'planks',
    roughnessHint: 'نیمه‌مات',
  },
  {
    id: 'travertine_ceramic',
    name: 'سرامیک تراورتن',
    description: 'سنگ کرم کلاسیک ایرانی با دوام و روشنایی بالا',
    color: '#DFD2BD',
    secondaryColor: '#CEC0A8',
    pattern: 'tiles',
    roughnessHint: 'مات',
  },
  {
    id: 'marble_white',
    name: 'سنگ مرمر سفید',
    description: 'رگه‌های ظریف طوسی با جلوه‌ای روشن و لوکس',
    color: '#ECEBE7',
    secondaryColor: '#C8C8C4',
    pattern: 'marble',
    roughnessHint: 'براق',
  },
  {
    id: 'terrazzo',
    name: 'ترازو مدرن',
    description: 'دانه‌های رنگی طبیعی با حال‌وهوای معاصر و شاداب',
    color: '#DFDAD1',
    secondaryColor: '#B8A692',
    pattern: 'speckle',
    roughnessHint: 'مات',
  },
  {
    id: 'woven_carpet',
    name: 'موکت بافته کرم',
    description: 'بافت نرم و عایق صوتی، مناسب اتاق خواب',
    color: '#CFC7BC',
    secondaryColor: '#C0B7AA',
    pattern: 'woven',
    roughnessHint: 'مات',
  },
  {
    id: 'concrete_polish',
    name: 'بتن صیقلی',
    description: 'ظاهر معماری صنعتی برای فضاهای مینیمال',
    color: '#B8B5AF',
    secondaryColor: '#A4A099',
    pattern: 'smooth',
    roughnessHint: 'نیمه‌مات',
  },
];

export const CURTAIN_COLORS: ColorOption[] = [
  { id: 'linen_ivory', name: 'کتان شیری', hex: '#F4EFE6' },
  { id: 'oat_sheer', name: 'حریر کرم روشن', hex: '#E6DAC6' },
  { id: 'warm_grey', name: 'طوسی گرم', hex: '#B8B2A8' },
  { id: 'deep_teal', name: 'فیروزه‌ای سیر', hex: '#285D63' },
  { id: 'sage_linen', name: 'سبز مریم‌گلی', hex: '#94A696' },
  { id: 'burnt_ochre', name: 'خردلی آجری', hex: '#BA8352' },
  { id: 'velvet_navy', name: 'مخمل سرمه‌ای', hex: '#2D3E52' },
  { id: 'dusty_rose', name: 'صورتی خاکی', hex: '#C7A098' },
];

export interface CurtainStyleOption {
  id: CurtainStyle;
  name: string;
  description: string;
  lightFilterLabel: string;
  opacityHint: number;
}

export const CURTAIN_STYLES: CurtainStyleOption[] = [
  {
    id: 'sheer_linen',
    name: 'حریر کتان روشن',
    description: 'بافت لطیف و نیمه‌شفاف برای عبور نور طبیعی روز',
    lightFilterLabel: 'عبور نور بالا',
    opacityHint: 0.52,
  },
  {
    id: 'double_layer',
    name: 'دولایه شب‌وروز',
    description: 'ترکیب حریر داخلی با دکور کناری ضخیم؛ رایج در پذیرایی‌های ایرانی',
    lightFilterLabel: 'قابل تنظیم',
    opacityHint: 0.78,
  },
  {
    id: 'pleated_velvet',
    name: 'مخمل چین‌دار ضخیم',
    description: 'عایق نور و صدا با ایستایی باشکوه برای اتاق خواب و پذیرایی',
    lightFilterLabel: 'سایه‌انداز کامل',
    opacityHint: 0.94,
  },
  {
    id: 'roman_blind',
    name: 'شید رومن مدرن',
    description: 'جمع‌شونده مینیمال و مرتب، مناسب پنجره‌های کوچک و اتاق کار',
    lightFilterLabel: 'نور کنترل‌شده',
    opacityHint: 0.82,
  },
];

export const BATHROOM_WALL_TILES: BathroomOption[] = [
  { id: 'travertine_vein', name: 'سنگ تراورتن کرم', color: '#E3D7C3', secondaryColor: '#D1C2AA', subtitle: 'اسلب بزرگ مات' },
  { id: 'calacatta_marble', name: 'مرمر کالاکاتا', color: '#F0EFEC', secondaryColor: '#CBCAC5', subtitle: 'رگه‌دار روشن' },
  { id: 'persian_emerald', name: 'کاشی سبز زمردی', color: '#4B726D', secondaryColor: '#395A56', subtitle: 'دست‌ساز لعاب‌دار' },
  { id: 'sand_fluted', name: 'سرامیک شیاردار شنی', color: '#D8CBB8', secondaryColor: '#C4B59F', subtitle: 'تکسچر عمودی' },
  { id: 'graphite_stone', name: 'سنگ گرافیت تیره', color: '#585A5E', secondaryColor: '#45474A', subtitle: 'مدرن هتلی' },
];

export const BATHROOM_FLOOR_TILES: BathroomOption[] = [
  { id: 'matte_travertine', name: 'سرامیک مات تراورتن', color: '#CBBCA6', subtitle: 'ضد لغزش R10' },
  { id: 'terrazzo_bath', name: 'ترازو طوسی روشن', color: '#CFCBC3', subtitle: 'دانه‌دار مقاوم' },
  { id: 'basalt_dark', name: 'بازالت ذغالی', color: '#4B4C4F', subtitle: 'بافت سنگی' },
  { id: 'warm_limestone', name: 'سنگ آهک گرم', color: '#DDD1C0', subtitle: 'یکدست ملایم' },
];

export const BATHROOM_VANITY_FINISHES: BathroomOption[] = [
  { id: 'natural_oak', name: 'بلوط طبیعی', color: '#C59E72', subtitle: 'ضد رطوبت' },
  { id: 'walnut_matte', name: 'گردو مات', color: '#6E4E34', subtitle: 'گرم و کلاسیک' },
  { id: 'sage_lacquer', name: 'پلی‌اورتان سبز', color: '#7D9285', subtitle: 'مات ابریشمی' },
  { id: 'ivory_lacquer', name: 'سفید شیری', color: '#ECE8E0', subtitle: 'تمیز و روشن' },
];

export const BATHROOM_FIXTURES: { id: 'brushed_brass' | 'matte_black' | 'chrome' | 'gunmetal'; name: string; color: string }[] = [
  { id: 'brushed_brass', name: 'برنج برس‌خورده', color: '#B89456' },
  { id: 'matte_black', name: 'مشکی مات', color: '#28292B' },
  { id: 'chrome', name: 'کروم براق', color: '#C8CDD1' },
  { id: 'gunmetal', name: 'طوسی دودی', color: '#5F6368' },
];
