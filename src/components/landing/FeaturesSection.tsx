// TASK039 features grid: editorial asymmetric layout (alternating wide /
// narrow cards), each card carries its own real visual, matching icon and
// a link to its dedicated /features/:slug detail page.
import { ArrowLeft } from 'lucide-react';
import { FEATURES, type FeatureInfo } from '@/data/features';
import { navigateTo } from '@/lib/router';
import { Reveal } from './motion';

/** Alternating editorial spans (desktop 12-col grid): wide, narrow, … */
const SPANS = ['md:col-span-7', 'md:col-span-5', 'md:col-span-5', 'md:col-span-7', 'md:col-span-7', 'md:col-span-5'];

const KIND_LABEL: Record<FeatureInfo['visual']['kind'], string> = {
  real: 'خروجی واقعی رومورا',
  inspiration: 'تصویر الهام‌بخش',
};

function FeatureCard({ feature, span, index }: { feature: FeatureInfo; span: string; index: number }) {
  const Icon = feature.icon;
  const href = `/features/${feature.slug}`;
  return (
    <Reveal delay={(index % 2) * 90} className={span}>
      <a
        href={href}
        onClick={(e) => {
          e.preventDefault();
          navigateTo(href);
        }}
        className="feature-card group flex h-full flex-col overflow-hidden rounded-3xl bg-surface shadow-warm-md ring-1 ring-black/5 hover:shadow-warm-lg"
      >
        <div className="relative overflow-hidden">
          <img
            src={feature.visual.src}
            alt={feature.visual.alt}
            width={1200}
            height={750}
            loading="lazy"
            className="feature-visual aspect-[16/10] w-full object-cover"
          />
          <span className="absolute top-3 right-3 rounded-full bg-[#211d19]/80 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
            {KIND_LABEL[feature.visual.kind]}
          </span>
        </div>
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="mb-3 flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Icon className="h-5 w-5" />
            </span>
            <h3 className="text-lg font-extrabold text-inkWarm sm:text-xl">{feature.title}</h3>
          </div>
          <p className="flex-1 text-sm leading-7 text-inkWarm-secondary">{feature.short}</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-accent">
            بیشتر بدانید
            <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
          </span>
        </div>
      </a>
    </Reveal>
  );
}

export default function FeaturesSection() {
  return (
    <section id="features" data-story-anchor className="bg-[#f3ead9]/60 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mb-12 text-center">
          <p className="mb-2 text-sm font-extrabold text-accent">امکانات رومورا</p>
          <h2 className="text-3xl font-black text-inkWarm sm:text-4xl">
            هرچه برای چیدن خانه لازم داری، اینجاست
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-8 text-inkWarm-secondary">
            از ساخت اتاق و حمام تا تنظیم دقیق ابعاد و ارتفاع و گرفتن خروجی نهایی — روی هر
            بخش کلیک کن تا دموی واقعی‌اش را ببینی.
          </p>
        </Reveal>
        <div className="grid gap-6 md:grid-cols-12">
          {FEATURES.map((feature, i) => (
            <FeatureCard key={feature.slug} feature={feature} span={SPANS[i]} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
