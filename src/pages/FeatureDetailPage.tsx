// TASK039 feature detail page (`/features/:slug`): unique content and a
// unique visual demo per feature, fed from the single FEATURES catalogue.
// Only real, shipped capabilities are described.
import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, Camera, Check } from 'lucide-react';
import { FEATURES, featureBySlug, type FeatureInfo } from '@/data/features';
import { designLinkProps, navigateTo, scrollTopLinkProps } from '@/lib/router';
import Header from '@/components/landing/Header';
import Footer from '@/components/landing/Footer';

const KIND_LABEL: Record<FeatureInfo['visual']['kind'], string> = {
  real: 'خروجی واقعی رومورا',
  inspiration: 'تصویر الهام‌بخش',
};

function VisualDemo({ feature }: { feature: FeatureInfo }) {
  const { visual, demo } = feature;
  return (
    <figure>
      <div className="relative overflow-hidden rounded-[1.75rem] shadow-warm-lg ring-1 ring-black/5">
        <img
          src={visual.src}
          alt={visual.alt}
          width={1400}
          height={875}
          className={`aspect-[16/10] w-full object-cover ${demo === 'pan' ? 'demo-pan' : ''}`}
        />
        <span className="absolute top-4 right-4 rounded-full bg-[#211d19]/80 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-sm">
          {KIND_LABEL[visual.kind]}
        </span>

        {demo === 'height' && (
          <div className="pointer-events-none absolute bottom-4 right-4 left-4 flex items-end justify-between gap-4 rounded-2xl bg-[#211d19]/75 p-4 text-white backdrop-blur-sm sm:right-auto sm:min-w-[300px]">
            <div>
              <p className="text-sm font-extrabold">ارتفاع وسیله در Inspector</p>
              <p className="mt-1 text-xs leading-5 text-white/80">
                عدد دقیق ارتفاع (به متر) همان لحظه نمایش داده می‌شود و در پروژه ذخیره می‌ماند.
              </p>
            </div>
            <div className="flex shrink-0 items-end gap-1.5" aria-hidden="true">
              <div className="demo-height h-16 w-3.5 rounded-t bg-accent" />
              <div className="h-16 w-px self-stretch bg-white/30" />
              <span className="pb-1 text-[11px] font-bold text-white/85">۱٫۹×</span>
            </div>
          </div>
        )}

        {demo === 'download' && (
          <div className="pointer-events-none absolute right-4 bottom-4 left-4 rounded-2xl bg-[#211d19]/75 p-4 text-white backdrop-blur-sm sm:right-auto sm:min-w-[320px]">
            <p className="flex items-center gap-2 text-sm font-extrabold">
              <Camera className="h-4 w-4" />
              خروجی تصویر (PNG)
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20" aria-hidden="true">
              <div className="demo-download-bar h-full rounded-full bg-accent" />
            </div>
            <p className="mt-2 text-xs leading-5 text-white/80">
              رندر نهایی بدون دستگیره‌های ویرایش — در اندازهٔ نمایش یا دو برابر.
            </p>
          </div>
        )}
      </div>
      <figcaption className="mt-3 text-center text-xs font-semibold text-inkWarm-secondary">
        {visual.alt}
      </figcaption>
    </figure>
  );
}

export default function FeatureDetailPage({ slug }: { slug: string }) {
  const feature = featureBySlug(slug);

  useEffect(() => {
    const scroller = document.querySelector<HTMLElement>('[data-landing-scroll]');
    scroller?.scrollTo({ top: 0 });
  }, [slug]);

  if (!feature) return null;
  const Icon = feature.icon;
  const others = FEATURES.filter((f) => f.slug !== feature.slug);

  return (
    <div data-landing-scroll id="landing-top" className="h-full overflow-y-auto scroll-smooth bg-[#faf4e8]">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <a
          {...scrollTopLinkProps()}
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('/');
          }}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-accent"
        >
          <ArrowRight className="h-4 w-4" />
          بازگشت به صفحه اصلی
        </a>

        <div className="mt-6 flex items-start gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent text-white shadow-warm-md">
            <Icon className="h-7 w-7" />
          </span>
          <div>
            <h1 className="text-3xl font-black text-inkWarm sm:text-4xl">{feature.title}</h1>
            <p className="mt-3 max-w-3xl text-base leading-9 text-inkWarm-secondary">
              {feature.intro}
            </p>
          </div>
        </div>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1.5fr_1fr]">
          <VisualDemo feature={feature} />

          <section aria-label="قابلیت‌ها" className="rounded-3xl bg-surface p-6 shadow-warm-md ring-1 ring-black/5 sm:p-7">
            <h2 className="text-lg font-extrabold text-inkWarm">چه چیزی دستت می‌دهد؟</h2>
            <ul className="mt-4 space-y-3.5">
              {feature.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-sm leading-7 text-inkWarm-secondary">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <Check className="h-3 w-3" />
                  </span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <a
              {...designLinkProps()}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 text-base font-bold text-white shadow-warm-md transition hover:bg-accent-hover sm:w-auto"
            >
              امتحانش کن در ویرایشگر
              <ArrowLeft className="h-4 w-4" />
            </a>
          </section>
        </div>

        <section aria-label="سایر امکانات" className="mt-16">
          <h2 className="text-xl font-black text-inkWarm sm:text-2xl">امکانات دیگر رومورا</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((f) => {
              const FIcon = f.icon;
              const href = `/features/${f.slug}`;
              return (
                <a
                  key={f.slug}
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(href);
                  }}
                  className="group flex items-center gap-3 rounded-2xl bg-surface p-4 ring-1 ring-black/5 transition hover:ring-accent/30"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <FIcon className="h-5 w-5" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-extrabold text-inkWarm">{f.title}</span>
                    <span className="block text-xs leading-5 text-inkWarm-secondary">{f.short}</span>
                  </span>
                  <ArrowLeft className="h-4 w-4 shrink-0 text-accent transition-transform group-hover:-translate-x-1" />
                </a>
              );
            })}
          </div>
        </section>

        <section className="relative mt-16 overflow-hidden rounded-[2rem] bg-accent px-6 py-12 text-center text-white shadow-warm-lg sm:px-12">
          <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-white/10" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-16 -bottom-28 h-64 w-64 rounded-full bg-black/10" aria-hidden="true" />
          <h2 className="relative text-2xl font-black sm:text-3xl">
            خانه‌ای را طراحی کن که همیشه در ذهنت بوده
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-sm leading-7 text-white/85 sm:text-base">
            حالا وقتش است؛ اولین اتاقت را در رومورا بچین و نتیجه را زنده در سه‌بعدی ببین.
          </p>
          <a
            {...designLinkProps()}
            className="relative mt-6 inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-base font-bold text-accent shadow-warm-md transition hover:bg-[#fff4e8] sm:text-lg"
          >
            همین حالا شروع کن
            <ArrowLeft className="h-5 w-5" />
          </a>
        </section>
      </main>
      <Footer />
    </div>
  );
}
