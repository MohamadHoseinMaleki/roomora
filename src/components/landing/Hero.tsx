// TASK039 cinematic hero: full-screen real render with warm floor scrim,
// staggered entrance and restrained transform-only parallax on scroll.
// Reduced-motion users get a fully static composition.
import { useRef } from 'react';
import { ArrowLeft } from 'lucide-react';
import { designLinkProps } from '@/lib/router';
import { usePrefersReducedMotion, useScrollProgress } from './motion';

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useScrollProgress(
    sectionRef,
    (progress) => {
      // progress 0→1 while the hero scrolls out; keep effects subtle.
      const bgEl = sectionRef.current?.querySelector<HTMLElement>('[data-hero-bg]');
      const textEl = textRef.current;
      if (bgEl) bgEl.style.transform = `translateY(${progress * 12}%) scale(${1 + progress * 0.04})`;
      if (textEl) {
        textEl.style.transform = `translateY(${progress * -26}px)`;
        textEl.style.opacity = `${1 - progress * 0.55}`;
      }
    },
    !reducedMotion,
  );

  return (
    <section
      ref={sectionRef}
      data-story-anchor
      className="relative flex min-h-[calc(100dvh-4rem)] items-end overflow-hidden sm:items-center"
    >
      {/* Background photo (pre-scaled layer prevents edge reveal on parallax) */}
      <div className="absolute inset-0">
        <div data-hero-bg className="absolute inset-0 will-change-transform">
          <img
            src="/images/landing/hero.webp"
            alt=""
            width={1920}
            height={1080}
            className="h-full w-full object-cover"
          />
        </div>
        {/* warm scrims: floor-up gradient + RTL-side vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#2a1d12]/85 via-[#2a1d12]/25 to-[#2a1d12]/10" />
        <div className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-[#1d150c]/45" />
      </div>

      {/* Content */}
      <div className="relative mx-auto w-full max-w-6xl px-4 pt-24 pb-16 sm:px-6 sm:py-28">
        <div ref={textRef} className="max-w-2xl will-change-transform">
          <p
            className="hero-in mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold text-[#ffe9cf] backdrop-blur-sm sm:text-sm"
            style={{ animationDelay: '60ms' }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#ffb37a]" />
            محصول ایرانی طراحی داخلی سه‌بعدی
          </p>

          <h1
            className="hero-in text-4xl leading-[1.15] font-black text-white drop-shadow-lg sm:text-5xl lg:text-6xl lg:leading-[1.12]"
            style={{ animationDelay: '140ms' }}
          >
            خانه‌ای را طراحی کن که{' '}
            <span className="text-[#ffb37a]">همیشه در ذهنت بوده</span>
          </h1>

          <p
            className="hero-in mt-5 max-w-xl text-base leading-8 text-[#f7ead3] sm:text-lg sm:leading-9"
            style={{ animationDelay: '230ms' }}
          >
            رومورا استودیو طراحی داخلی سه‌بعدی فارسی است؛ اتاق و حمام خانه‌ات را با مبلمان
            ایرانی بچین، ابعاد و ارتفاع هر وسیله را تنظیم کن و چیدمان نهایی‌ات را زنده در
            سه‌بعدی ببین.
          </p>

          <div
            className="hero-in mt-8 flex flex-wrap items-center gap-3"
            style={{ animationDelay: '320ms' }}
          >
            <a
              {...designLinkProps()}
              className="inline-flex items-center gap-2 rounded-full bg-accent px-8 py-4 text-base font-bold text-white shadow-warm-lg transition hover:bg-accent-hover sm:text-lg"
            >
              همین حالا شروع کن
              <ArrowLeft className="h-5 w-5" />
            </a>
            <a
              href="#story"
              onClick={(e) => {
                e.preventDefault();
                document
                  .getElementById('story')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20 sm:text-base"
            >
              تماشای داستان طراحی
            </a>
          </div>

          <ul
            className="hero-in mt-9 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-[#f0dfc2] sm:text-sm"
            style={{ animationDelay: '410ms' }}
          >
            <li>✓ بدون نصب و ثبت‌نام</li>
            <li>✓ ذخیرهٔ خودکار پروژه</li>
            <li>✓ خروجی تصویر PNG</li>
          </ul>
        </div>
      </div>

      {/* scroll cue */}
      <div className="hero-in absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-[#f0dfc2]/80 md:flex" style={{ animationDelay: '600ms' }} aria-hidden="true">
        <span className="text-[11px] font-semibold">اسکرول کن</span>
        <span className="scroll-cue flex h-8 w-5 justify-center rounded-full border border-current pt-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
        </span>
      </div>
    </section>
  );
}
