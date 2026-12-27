// LandingPage — Roomora public home (`/`, TASK038).
//
// A Persian RTL marketing page that introduces the product and funnels
// into the existing 3D workspace at `/design` (EditorPage, untouched).
// No fabricated stats/testimonials/features: every claim below maps to a
// real canonical capability (3D room/bathroom design, furniture move /
// rotate / scale / height, autosave project library, PNG export).
//
// Notes:
// - The app shell CSS sets `body { overflow: hidden }` for the editor, so
//   the landing page scrolls inside its own full-height container.
// - Scroll-reveal uses a tiny IntersectionObserver wrapper (.reveal in
//   index.css); no animation dependency.
// - Showcase imagery is inspirational interior photography; the workspace
//   section shows a real Roomora render (app-design.png, exported PNG).
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Armchair,
  ArrowLeft,
  Bath,
  Box,
  Camera,
  Check,
  Download,
  LayoutGrid,
  Menu,
  Move,
  Ruler,
  Save,
  SlidersHorizontal,
  Sofa,
  X,
  type LucideIcon,
} from 'lucide-react';
import { navigateTo } from '@/lib/router';
import { faDigits } from '@/lib/utils';

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

function goDesign(e: React.MouseEvent) {
  e.preventDefault();
  navigateTo('/design');
}

function scrollTop(e: React.MouseEvent) {
  e.preventDefault();
  document.getElementById('landing-top')?.scrollIntoView({ behavior: 'smooth' });
}

const PRIMARY_BTN =
  'inline-flex items-center justify-center gap-2 rounded-full bg-accent px-7 py-3.5 text-base font-bold text-white shadow-warm-md transition hover:bg-accent-hover';
const SECONDARY_BTN =
  'inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-7 py-3.5 text-base font-bold text-inkWarm transition hover:border-accent-border hover:bg-accent-soft hover:text-accent';

function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <Reveal className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
      <p className="mb-3 text-sm font-bold text-accent">{eyebrow}</p>
      <h2 className="text-3xl font-extrabold leading-snug text-inkWarm sm:text-4xl">{title}</h2>
      {subtitle && <p className="mt-4 leading-8 text-inkWarm-secondary">{subtitle}</p>}
    </Reveal>
  );
}

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------

const NAV_LINKS = [
  { label: 'امکانات', href: '#features' },
  { label: 'مراحل کار', href: '#steps' },
  { label: 'نمونه فضاها', href: '#showcase' },
  { label: 'مزایا', href: '#benefits' },
];

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <a
          href="/"
          onClick={scrollTop}
          className="flex shrink-0 items-center gap-2.5"
          aria-label="رومورا — صفحه اصلی"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-white shadow-warm-md">
            <Sofa className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className="block text-lg font-extrabold text-inkWarm">
              رومورا{' '}
              <span className="text-[11px] font-semibold tracking-[0.18em] text-accent" dir="ltr">
                ROOMORA
              </span>
            </span>
            <span className="block text-[11px] text-inkWarm-secondary">
              استودیو طراحی داخلی سه‌بعدی
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="بخش‌های سایت">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-inkWarm-secondary transition hover:text-accent"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href="/design" onClick={goDesign} className={`${PRIMARY_BTN} whitespace-nowrap px-4 py-2.5 text-sm sm:px-5`}>
            شروع طراحی
            <ArrowLeft className="h-4 w-4" />
          </a>
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-inkWarm md:hidden"
            aria-label={menuOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          className="border-t border-line bg-surface px-4 py-3 md:hidden"
          aria-label="بخش‌های سایت"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-inkWarm transition hover:bg-accent-soft hover:text-accent"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}

// ---------------------------------------------------------------------------
// Hero
// ---------------------------------------------------------------------------

function Hero() {
  return (
    <section className="border-b border-line bg-surface-subtle">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-2 lg:pb-24 lg:pt-16">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-accent-border bg-accent-soft px-4 py-1.5 text-xs font-bold text-accent">
            <Box className="h-3.5 w-3.5" />
            استودیو طراحی داخلی سه‌بعدی، به زبان فارسی
          </span>
          <h1 className="mt-6 text-4xl font-extrabold leading-[1.35] text-inkWarm sm:text-5xl sm:leading-[1.3]">
            فضای خانه‌ات را پیش از چیدنش،
            <span className="text-accent"> سه‌بعدی </span>
            ببین
          </h1>
          <p className="mt-5 max-w-xl text-base leading-8 text-inkWarm-secondary sm:text-lg sm:leading-9">
            رومورا یک ابزار ساده و فارسی برای طراحی دکوراسیون خانه است؛ اتاق و حمام را بساز،
            مبلمان را بچین، ابعاد و ارتفاع وسایل را تنظیم کن و نتیجه را همان لحظه در نمای
            سه‌بعدی زنده مشاهده کن — بدون نیاز به تخصص طراحی.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="/design" onClick={goDesign} className={PRIMARY_BTN}>
              طراحی خانه من
              <ArrowLeft className="h-5 w-5" />
            </a>
            <a href="#features" className={SECONDARY_BTN}>
              مشاهده امکانات
            </a>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-inkWarm-secondary">
            {['بدون نیاز به تخصص طراحی', 'ذخیره خودکار پروژه‌ها', 'خروجی تصویر PNG'].map(
              (text) => (
                <li key={text} className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-accent" />
                  {text}
                </li>
              ),
            )}
          </ul>
        </Reveal>

        <Reveal delay={150} className="relative">
          <div className="overflow-hidden rounded-b-[2rem] rounded-t-[7rem] border border-line shadow-warm-panel sm:rounded-t-[10rem]">
            <img
              src="/images/landing/hero.jpg"
              alt="پذیرایی مدرن با الهام از دکوراسیون ایرانی"
              className="aspect-[4/3] w-full object-cover"
              loading="eager"
            />
          </div>
          <div className="absolute bottom-5 right-5 flex items-center gap-2.5 rounded-2xl bg-surface/95 px-4 py-3 shadow-warm-md backdrop-blur">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Save className="h-5 w-5" />
            </span>
            <span className="text-sm font-bold text-inkWarm">پروژه‌ات خودکار ذخیره می‌شود</span>
          </div>
          <div className="absolute left-5 top-6 hidden items-center gap-2.5 rounded-2xl bg-surface/95 px-4 py-3 shadow-warm-md backdrop-blur sm:flex">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Camera className="h-5 w-5" />
            </span>
            <span className="text-sm font-bold text-inkWarm">خروجی PNG از چیدمان</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Features
// ---------------------------------------------------------------------------

interface Feature {
  icon: LucideIcon;
  title: string;
  text: string;
}

const FEATURES: Feature[] = [
  {
    icon: Box,
    title: 'طراحی سه‌بعدی اتاق',
    text: 'ابعاد اتاق را انتخاب کن و چیدمان را در نمای سه‌بعدی زنده، از هر زاویه ببین و بچین.',
  },
  {
    icon: Bath,
    title: 'طراحی حمام و سرویس',
    text: 'وان، روشویی، توالت و دوش را با تنظیمات آمادهٔ حمام در فضای خودت جاگذاری کن.',
  },
  {
    icon: Move,
    title: 'افزودن و جابه‌جایی مبلمان',
    text: 'با موس یا لمس، وسیله‌ها را انتخاب کن، بکش و دقیقاً سر جای دلخواهت قرار بده.',
  },
  {
    icon: Ruler,
    title: 'تغییر ابعاد و چیدمان',
    text: 'مقیاس کلی، ارتفاع و زاویهٔ چرخش هر وسیله جداگانه در کنترل توست؛ همه‌چیز در لحظه اعمال می‌شود.',
  },
  {
    icon: Save,
    title: 'ذخیرهٔ پروژه‌ها',
    text: 'چند پروژه بساز و بین آن‌ها جابه‌جا شو؛ ذخیرهٔ خودکار، خیال‌ات را از گم‌شدن کارت راحت می‌کند.',
  },
  {
    icon: Camera,
    title: 'خروجی تصویر از طراحی',
    text: 'از چیدمان نهایی‌ات تصویر PNG بگیر و با خانواده یا نصاب به اشتراک بگذار.',
  },
];

function Features() {
  return (
    <section id="features" className="scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="امکانات رومورا"
          title="هرچه برای چیدن خانه لازم داری، اینجاست"
          subtitle="از انتخاب ابعاد اتاق تا تنظیم دقیق ارتفاع مبلمان؛ همه‌چیز ساده، فارسی و در دسترس است."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, i) => (
            <Reveal key={feature.title} delay={(i % 3) * 90}>
              <article className="group h-full rounded-3xl border border-line bg-surface p-6 shadow-warm-md transition duration-300 hover:-translate-y-1 hover:shadow-warm-panel sm:p-7">
                <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent transition group-hover:bg-accent group-hover:text-white">
                  <feature.icon className="h-6 w-6" />
                </span>
                <h3 className="text-lg font-extrabold text-inkWarm">{feature.title}</h3>
                <p className="mt-2.5 text-sm leading-7 text-inkWarm-secondary">{feature.text}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120} className="mt-10">
          <figure className="overflow-hidden rounded-[2rem] border border-line shadow-warm-panel">
            <img
              src="/images/landing/app-design.png"
              alt="محیط طراحی سه‌بعدی رومورا — نمونهٔ چیدمان پذیرایی"
              className="aspect-[16/10] w-full object-cover sm:aspect-[16/8]"
              loading="lazy"
            />
          </figure>
          <p className="mt-3 text-center text-sm text-inkWarm-muted">
            محیط واقعی طراحی رومورا — همین چیدمان را می‌توانید در چند دقیقه بسازید.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Steps
// ---------------------------------------------------------------------------

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: LayoutGrid,
    title: 'انتخاب فضای موردنظر',
    text: 'اتاق یا حمام را انتخاب کن و ابعادش را با شرایط خانه‌ات تنظیم کن.',
  },
  {
    icon: Armchair,
    title: 'چیدمان وسایل',
    text: 'مبلمان را اضافه کن و با کشیدن، سر جای مناسب در فضا بچین.',
  },
  {
    icon: SlidersHorizontal,
    title: 'شخصی‌سازی و تغییر ابعاد',
    text: 'چرخش، مقیاس و ارتفاع هر وسیله را دقیقاً مطابق سلیقه‌ات تنظیم کن.',
  },
  {
    icon: Download,
    title: 'ذخیره و دریافت خروجی',
    text: 'پروژه‌ات خودکار ذخیره می‌شود؛ در پایان از آن تصویر PNG بگیر.',
  },
];

function Steps() {
  return (
    <section id="steps" className="scroll-mt-24 border-y border-line bg-surface-subtle py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="مراحل کار"
          title="در چهار قدم، از ایده تا چیدمان"
          subtitle="رومورا طوری طراحی شده که بدون آموزش خاصی، از همان اولین ورود کارت را شروع کنی."
        />
        <div className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div
            className="absolute inset-x-16 top-8 hidden border-t-2 border-dashed border-line-strong lg:block"
            aria-hidden="true"
          />
          {STEPS.map((step, i) => (
            <Reveal key={step.title} delay={i * 110} className="relative text-center">
              <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-accent-border bg-surface text-accent shadow-warm-md">
                <step.icon className="h-7 w-7" />
                <span className="absolute -left-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-[11px] font-extrabold text-white">
                  {faDigits(i + 1)}
                </span>
              </div>
              <h3 className="mt-5 text-base font-extrabold text-inkWarm">{step.title}</h3>
              <p className="mx-auto mt-2 max-w-[16rem] text-sm leading-7 text-inkWarm-secondary">
                {step.text}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Showcase
// ---------------------------------------------------------------------------

const SHOWCASE: { src: string; alt: string; label: string }[] = [
  { src: '/images/landing/showcase-living.jpg', alt: 'پذیرایی مدرن و گرم', label: 'پذیرایی' },
  { src: '/images/landing/showcase-bedroom.jpg', alt: 'اتاق خواب آرام با نور طبیعی', label: 'اتاق خواب' },
  { src: '/images/landing/showcase-kitchen.jpg', alt: 'آشپزخانهٔ مدرن با جزیرهٔ مرمری', label: 'آشپزخانه' },
  { src: '/images/landing/showcase-bathroom.jpg', alt: 'حمام روشن و مدرن با وان', label: 'حمام' },
];

function Showcase() {
  return (
    <section id="showcase" className="scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="نمونه فضاها"
          title="فضایی که در ذهنت داری، از اینجا شروع می‌شود"
          subtitle="از پذیرایی و اتاق خواب تا حمام؛ ایده بگیر و نسخهٔ خودت را در رومورا بساز."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SHOWCASE.map((item, i) => (
            <Reveal key={item.label} delay={i * 90}>
              <figure className="group relative overflow-hidden rounded-3xl border border-line shadow-warm-md">
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <figcaption className="absolute bottom-3 right-3 rounded-full bg-surface/90 px-4 py-1.5 text-sm font-bold text-inkWarm backdrop-blur">
                  {item.label}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Main CTA + Benefits
// ---------------------------------------------------------------------------

function MainCta() {
  return (
    <section className="pb-16 sm:pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-accent px-6 py-14 text-center text-white shadow-warm-panel sm:px-12 sm:py-20">
            <Sofa
              className="absolute -bottom-10 -left-8 h-48 w-48 -rotate-6 opacity-10"
              aria-hidden="true"
            />
            <Sofa
              className="absolute -right-8 -top-10 h-40 w-40 rotate-12 opacity-10"
              aria-hidden="true"
            />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="text-3xl font-extrabold leading-snug sm:text-4xl sm:leading-snug">
                خونه‌ات رو همون‌طوری طراحی کن که همیشه توی ذهنت بوده
              </h2>
              <p className="mt-4 text-base leading-8 text-white/85 sm:text-lg">
                بدون نیاز به تخصص طراحی، فضای موردعلاقه‌ات رو بساز، مبلمان رو بچین و نتیجه رو
                سه‌بعدی ببین.
              </p>
              <a
                href="/design"
                onClick={goDesign}
                className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-white px-8 py-3.5 text-base font-extrabold text-accent shadow-warm-md transition hover:bg-accent-soft"
              >
                همین حالا شروع کن
                <ArrowLeft className="h-5 w-5" />
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

const BENEFITS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Check,
    title: 'طراحی ساده',
    text: 'رابط کاملاً فارسی و روان؛ بدون منحنی یادگیری ابزارهای حرفه‌ای، از اولین دقیقه مشغول طراحی می‌شوی.',
  },
  {
    icon: Box,
    title: 'مشاهدهٔ سه‌بعدی',
    text: 'چیدمان را همان لحظه در فضای سه‌بعدی زنده ببین و از زوایای مختلف بررسی کن.',
  },
  {
    icon: SlidersHorizontal,
    title: 'کنترل چیدمان',
    text: 'جابه‌جایی، چرخش، تغییر اندازه و ارتفاع هر وسیله دقیقاً در دستان توست.',
  },
  {
    icon: Camera,
    title: 'ذخیره و خروجی گرفتن',
    text: 'پروژه‌ها خودکار در مرورگرت ذخیره می‌شوند و از هر طراحی می‌توانی تصویر PNG بگیری.',
  },
];

function Benefits() {
  return (
    <section id="benefits" className="scroll-mt-24 border-t border-line bg-surface-subtle py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="چرا رومورا؟"
          title="مزایایی که طراحی خانه را لذت‌بخش می‌کند"
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((benefit, i) => (
            <Reveal key={benefit.title} delay={i * 90}>
              <article className="h-full rounded-3xl border border-line bg-surface p-6 text-center shadow-warm-md transition duration-300 hover:-translate-y-1 sm:p-7">
                <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
                  <benefit.icon className="h-6 w-6" />
                </span>
                <h3 className="text-base font-extrabold text-inkWarm">{benefit.title}</h3>
                <p className="mt-2.5 text-sm leading-7 text-inkWarm-secondary">{benefit.text}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={100} className="mt-12 text-center">
          <a href="/design" onClick={goDesign} className={PRIMARY_BTN}>
            طراحی خانه من را شروع کن
            <ArrowLeft className="h-5 w-5" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Footer
// ---------------------------------------------------------------------------

function Footer() {
  return (
    <footer className="bg-[#211d19] text-[#f3ead9]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-white">
              <Sofa className="h-5 w-5" />
            </span>
            <span className="text-lg font-extrabold">
              رومورا{' '}
              <span className="text-[11px] font-semibold tracking-[0.18em] text-[#d8a08a]" dir="ltr">
                ROOMORA
              </span>
            </span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-7 text-[#cbbfa9]">
            استودیو طراحی داخلی سه‌بعدی به سبک ایرانی؛ اتاق و حمام خانه‌ات را بچین، ابعاد و
            ارتفاع مبلمان را تنظیم کن و نتیجه را زنده در سه‌بعدی ببین.
          </p>
          <a
            href="/design"
            onClick={goDesign}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-white transition hover:bg-accent-hover"
          >
            شروع طراحی
            <ArrowLeft className="h-4 w-4" />
          </a>
        </div>

        <nav aria-label="دسترسی سریع">
          <h3 className="mb-4 text-sm font-extrabold text-white">دسترسی سریع</h3>
          <ul className="space-y-3 text-sm">
            <li>
              <a href="/" onClick={scrollTop} className="text-[#cbbfa9] transition hover:text-white">
                صفحه اصلی
              </a>
            </li>
            <li>
              <a href="/design" onClick={goDesign} className="text-[#cbbfa9] transition hover:text-white">
                شروع طراحی
              </a>
            </li>
          </ul>
        </nav>

        <nav aria-label="بخش‌های سایت">
          <h3 className="mb-4 text-sm font-extrabold text-white">بخش‌های سایت</h3>
          <ul className="space-y-3 text-sm">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="text-[#cbbfa9] transition hover:text-white">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-[#a2937c] sm:px-6">
          <p>رومورا — استودیو طراحی داخلی سه‌بعدی به سبک ایرانی</p>
          <p>خانه‌ات را همان‌طوری بچین که همیشه در ذهنت بوده</p>
        </div>
      </div>
    </footer>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function LandingPage() {
  return (
    <div id="landing-top" className="h-full scroll-smooth overflow-y-auto bg-surface text-inkWarm">
      <Header />
      <main>
        <Hero />
        <Features />
        <Steps />
        <Showcase />
        <MainCta />
        <Benefits />
      </main>
      <Footer />
    </div>
  );
}
