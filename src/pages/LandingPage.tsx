// TASK039 — Roomora immersive landing experience.
// Composition: cinematic hero → scroll-driven room story → features →
// showcase gallery → steps → benefits → final CTA. All copy describes
// real shipped capabilities; gallery items are labelled by kind.
import { ImageDown, Languages, MousePointerClick, ShieldCheck } from 'lucide-react';
import Header from '@/components/landing/Header';
import Footer from '@/components/landing/Footer';
import Hero from '@/components/landing/Hero';
import StorySection from '@/components/landing/StorySection';
import FeaturesSection from '@/components/landing/FeaturesSection';
import ShowcaseSection from '@/components/landing/ShowcaseSection';
import StepsSection from '@/components/landing/StepsSection';
import CtaSection from '@/components/landing/CtaSection';
import { Reveal } from '@/components/landing/motion';

const BENEFITS = [
  {
    icon: Languages,
    title: 'کاملاً فارسی و راست‌چین',
    body: 'رابط، کاتالوگ مبلمان و چیدمان‌های آماده با سلیقه و نیاز خانهٔ ایرانی طراحی شده‌اند.',
  },
  {
    icon: MousePointerClick,
    title: 'بدون نصب و ثبت‌نام',
    body: 'در مرورگر باز می‌شود و همان لحظه می‌توانی چیدمان را شروع کنی؛ روی موبایل هم لمسی کار می‌کند.',
  },
  {
    icon: ShieldCheck,
    title: 'ذخیرهٔ خودکار و امن',
    body: 'پروژه‌ات لحظه‌ای در مرورگر ذخیره می‌شود، با نسخهٔ پشتیبان و بازیابی امن هنگام خطا.',
  },
  {
    icon: ImageDown,
    title: 'خروجی PNG تمیز',
    body: 'در پایان، تصویر اتاقت را بدون هیچ ابزار ویرایشی و در وضوح دلخواه دانلود می‌کنی.',
  },
];

function BenefitsSection() {
  return (
    <section id="benefits" data-story-anchor className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mb-12 text-center">
          <p className="mb-2 text-sm font-extrabold text-accent">چرا رومورا؟</p>
          <h2 className="text-3xl font-black text-inkWarm sm:text-4xl">
            طراحی خانه، بدون دردسرِ فنی
          </h2>
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b, i) => {
            const Icon = b.icon;
            return (
              <Reveal key={b.title} delay={i * 90}>
                <article className="h-full rounded-3xl bg-surface p-6 shadow-warm-md ring-1 ring-black/5">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 text-base font-extrabold text-inkWarm">{b.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-inkWarm-secondary">{b.body}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div
      data-landing-scroll
      id="landing-top"
      className="h-full overflow-y-auto scroll-smooth bg-[#faf4e8] text-inkWarm"
    >
      <Header />
      <main>
        <Hero />
        <StorySection />
        <FeaturesSection />
        <ShowcaseSection />
        <StepsSection />
        <BenefitsSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}
