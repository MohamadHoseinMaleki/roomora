// Feature catalogue (TASK039) — single source of truth for the landing
// features grid AND the /features/:slug detail pages. Every capability
// listed here is a real, shipped Roomora behaviour (verified in the app);
// nothing unimplemented is advertised. Visuals are either real Roomora
// renders (kind: 'real') or inspirational interior photography
// (kind: 'inspiration') — the distinction is always shown in the UI.
import {
  Armchair,
  Bath,
  Box,
  Camera,
  FolderOpen,
  Ruler,
  type LucideIcon,
} from 'lucide-react';

export type FeatureSlug =
  | '3d-room'
  | 'bathroom'
  | 'furniture'
  | 'dimensions'
  | 'projects'
  | 'export';

export type VisualKind = 'real' | 'inspiration';
export type DemoKind = 'pan' | 'height' | 'download' | 'framed';

export interface FeatureInfo {
  slug: FeatureSlug;
  icon: LucideIcon;
  title: string;
  /** short card text on the landing page */
  short: string;
  /** longer intro paragraph on the detail page */
  intro: string;
  /** real capabilities, shown as bullets on the detail page */
  bullets: string[];
  visual: { src: string; alt: string; kind: VisualKind };
  demo: DemoKind;
}

export const FEATURES: FeatureInfo[] = [
  {
    slug: '3d-room',
    icon: Box,
    title: 'طراحی سه‌بعدی اتاق',
    short: 'ابعاد اتاق را انتخاب کن و چیدمان را در نمای سه‌بعدی زنده، از هر زاویه ببین و بچین.',
    intro:
      'با رومورا از یک اتاق خالی شروع می‌کنی و قدم‌به‌قدم آن را می‌سازی: ابعاد فضا، چیدمان‌های آمادهٔ ایرانی، نور و متریال — همه در نمای سه‌بعدی زنده که همان لحظه تغییر می‌کند.',
    bullets: [
      'انتخاب ابعاد اتاق و تغییر آن در هر لحظه (وسایل خودکار داخل فضا نگه داشته می‌شوند)',
      'چیدمان‌های آمادهٔ «پذیرایی ایرانی» و «اتاق خواب آرام» برای شروع سریع',
      'چرخش دوربین و مشاهدهٔ فضا از زاویه‌های مختلف، همراه با حالت‌های نمایش دیوار',
      'تنظیم نورپردازی صحنه و انتخاب متریال کف، دیوار و پرده',
      'نمای شماتیک دوبعدی از بالا برای دید دقیق پلان',
    ],
    visual: {
      src: '/images/landing/app-design.webp',
      alt: 'محیط طراحی سه‌بعدی رومورا — چیدمان پذیرایی',
      kind: 'real',
    },
    demo: 'pan',
  },
  {
    slug: 'bathroom',
    icon: Bath,
    title: 'طراحی حمام و سرویس',
    short: 'وان، روشویی، توالت و دوش را با تنظیمات آمادهٔ حمام در فضای خودت جاگذاری کن.',
    intro:
      'حمام، پرچالش‌ترین فضای خانه است؛ رومورا ناحیهٔ حمام اختصاصی دارد تا تجهیزات بهداشتی را دقیق و بی‌دردسر در فضایت جاگذاری کنی و نتیجه را سه‌بعدی ببینی.',
    bullets: [
      'فعال‌سازی ناحیهٔ حمام در کنار اتاق و چیدمان یکپارچه با بقیهٔ فضا',
      'تجهیزات آماده: وان، روشویی، توالت و دوش با یک کلیک',
      'تنظیم حضور هر تجهیز از پنل حمام، بدون درگیری با بقیهٔ چیدمان',
      'چیدمان پیش‌فرض کامل «حمام و سرویس» برای شروع سریع',
    ],
    visual: {
      src: '/images/landing/render-bathroom.webp',
      alt: 'خروجی واقعی رومورا — چیدمان حمام',
      kind: 'real',
    },
    demo: 'pan',
  },
  {
    slug: 'furniture',
    icon: Armchair,
    title: 'افزودن و جابه‌جایی مبلمان',
    short: 'با موس یا لمس، وسیله‌ها را انتخاب کن، بکش و دقیقاً سر جای دلخواهت قرار بده.',
    intro:
      'کتالوگ فارسی مبلمان رومورا از مبل و تخت تا گیاه و آباژور را پوشش می‌دهد. هر وسیله با یک کلیک وارد صحنه می‌شود و با موس یا انگشت، روان و دقیق جابه‌جا می‌شود.',
    bullets: [
      'کتالوگ دسته‌بندی‌شدهٔ فارسی با مدل‌های سه‌بعدی واقعی و جایگزین رویه‌ای هنگام بارگذاری',
      'انتخاب و جابه‌جایی با موس در دسکتاپ و لمس در موبایل؛ وسیله‌ها همیشه داخل اتاق می‌مانند',
      'چرخش دقیق با اسلایدر و دکمه‌های ۱۵ درجه، یا دستگیرهٔ چرخان در صحنه',
      'تکثیر و حذف سریع از نوار ابزار سه‌بعدی و کارت Inspector — حتی در گوشهٔ اتاق بدون روی‌هم‌افتادن',
      'جایگذاری هوشمند وسایل جدید دور از اشغال قبلی',
    ],
    visual: {
      src: '/images/landing/render-bedroom.webp',
      alt: 'خروجی واقعی رومورا — اتاق خواب با تخت و کمد',
      kind: 'real',
    },
    demo: 'pan',
  },
  {
    slug: 'dimensions',
    icon: Ruler,
    title: 'ابعاد، چرخش و ارتفاع',
    short: 'مقیاس کلی، ارتفاع و زاویهٔ چرخش هر وسیله جداگانه در کنترل توست؛ همه‌چیز در لحظه اعمال می‌شود.',
    intro:
      'گاهی یک مبل درست است، اما فقط بلندتر یا کوتاه‌تر می‌خواهی‌اش — یا تلویزیون باید بالاتر روی پایه بنشیند. در رومورا ارتفاع هر وسیله مستقل از مقیاس کلی تنظیم می‌شود و عدد دقیقش را به متر می‌بینی.',
    bullets: [
      'مقیاس یکنواخت (۰٫۵ تا ۱٫۹) برای بزرگ و کوچک‌کردن کلی وسیله',
      'ارتفاع مستقل (۰٫۵ تا ۱٫۹ برابر) با نمایش ارتفاع فعلی به متر در Inspector',
      'محدودهٔ حرکت خودکار داخل اتاق: با تغییر مقیاس یا چرخش، وسیله هرگز از دیوار بیرون نمی‌زند',
      'همهٔ تنظیمات در پروژه ذخیره و بعد از بستن صفحه هم بازیابی می‌شوند',
    ],
    visual: {
      src: '/images/landing/app-design.webp',
      alt: 'خروجی واقعی رومورا — جزئیات چیدمان',
      kind: 'real',
    },
    demo: 'height',
  },
  {
    slug: 'projects',
    icon: FolderOpen,
    title: 'ذخیره و مدیریت پروژه‌ها',
    short: 'چند پروژه بساز و بین آن‌ها جابه‌جا شو؛ ذخیرهٔ خودکار، خیال‌ات را از گم‌شدن کارت راحت می‌کند.',
    intro:
      'طرح‌های مختلف را نگه دار و مقایسه کن: رومورا پروژه‌ها را خودکار در مرورگرت ذخیره می‌کند و مدیریت کامل (ساخت، بازکردن، تکثیر، تغییر نام و حذف) در یک پنل سادهٔ فارسی در دسترس است.',
    bullets: [
      'ذخیرهٔ خودکار لحظه‌ای و دکمهٔ «ذخیره فوری»؛ بعد از بستن صفحه هم کارت سر جایش است',
      'مدیریت چند پروژه: ساخت، بازکردن، تکثیر، تغییر نام و حذف با تأیید',
      'حفاظت از داده: نسخهٔ پشتیبان خودکار و بازیابی امن هنگام خرابی داده',
      'حفاظت دوتبی: اگر در تب دیگری پروژه‌ها تغییر کنند، ذخیرهٔ نسخهٔ قدیمی متوقف می‌شود تا دادهٔ جدید پاک نشود',
      'خروجی و ورود پروژه به‌صورت فایل JSON برای جابه‌جایی و بک‌آپ دستی',
    ],
    visual: {
      src: '/images/landing/app-projects.webp',
      alt: 'پنل واقعی مدیریت پروژه‌های رومورا',
      kind: 'real',
    },
    demo: 'framed',
  },
  {
    slug: 'export',
    icon: Camera,
    title: 'خروجی تصویر PNG',
    short: 'از چیدمان نهایی‌ات تصویر PNG بگیر و با خانواده یا نصاب به اشتراک بگذار.',
    intro:
      'وقتی چیدمان کامل شد، یک کلیک تا تصویر نهایی فاصله داری: رومورا صحنه را بدون هیچ ابزار مزاحمی (گیزمو یا کادر انتخاب) و در وضوح دلخواه به PNG تبدیل می‌کند.',
    bullets: [
      'خروجی در اندازهٔ نمایش یا دو برابر، با حفظ نسبت تصویر و سقف ایمن وضوح',
      'رندر نهایی بدون دستگیره‌های ویرایش و کادر انتخاب — دقیقاً همان‌طور که می‌بینی',
      'دانلود فوری با نامی بر اساس عنوان پروژه؛ بدون نصب و آپلود در هیچ سروری',
    ],
    visual: {
      src: '/images/landing/app-design.webp',
      alt: 'خروجی واقعی PNG رومورا از چیدمان پذیرایی',
      kind: 'real',
    },
    demo: 'download',
  },
];

export function featureBySlug(slug: string): FeatureInfo | undefined {
  return FEATURES.find((f) => f.slug === slug);
}
