// TASK039 showcase gallery: asymmetric editorial grid mixing real
// Roomora renders (labelled «خروجی واقعی رومورا») with inspirational
// interior photography (labelled «تصویر الهام‌بخش»). Every tile is
// labelled; nothing misleading.
import { Reveal } from './motion';

interface Tile {
  src: string;
  alt: string;
  title: string;
  kind: 'real' | 'inspiration';
  span: string;
}

const TILES: Tile[] = [
  {
    src: '/images/landing/showcase-living.webp',
    alt: 'پذیرایی گرم و روشن با مبل کرم و نور طبیعی',
    title: 'پذیرایی',
    kind: 'inspiration',
    span: 'md:col-span-7',
  },
  {
    src: '/images/landing/render-bedroom.webp',
    alt: 'رندر واقعی رومورا از اتاق خواب با تخت و میز آرایش',
    title: 'اتاق خواب — ساخته‌شده در رومورا',
    kind: 'real',
    span: 'md:col-span-5',
  },
  {
    src: '/images/landing/showcase-kitchen.webp',
    alt: 'آشپزخانه مدرن با کابینت چوبی و جزیره',
    title: 'آشپزخانه',
    kind: 'inspiration',
    span: 'md:col-span-5',
  },
  {
    src: '/images/landing/render-bathroom.webp',
    alt: 'رندر واقعی رومورا از حمام با وان و روشویی',
    title: 'حمام — ساخته‌شده در رومورا',
    kind: 'real',
    span: 'md:col-span-7',
  },
];

export default function ShowcaseSection() {
  return (
    <section id="showcase" data-story-anchor className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mb-12 text-center">
          <p className="mb-2 text-sm font-extrabold text-accent">نمونه فضاها</p>
          <h2 className="text-3xl font-black text-inkWarm sm:text-4xl">
            از ایده تا اتاقی که می‌توانی لمسش کنی
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-8 text-inkWarm-secondary">
            بعضی از این فضاها مستقیماً در رومورا ساخته شده‌اند و بقیه الهام‌بخش‌اند؛ روی هر
            تصویر برچسبش را می‌بینی.
          </p>
        </Reveal>

        <div className="grid gap-5 md:grid-cols-12">
          {TILES.map((tile, i) => (
            <Reveal key={tile.src} delay={(i % 2) * 90} className={tile.span}>
              <figure className="gallery-item group relative overflow-hidden rounded-[1.75rem] shadow-warm-md ring-1 ring-black/5">
                <img
                  src={tile.src}
                  alt={tile.alt}
                  width={1400}
                  height={875}
                  loading="lazy"
                  className="feature-visual aspect-[16/10] w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-[#211d19]/85 via-[#211d19]/35 to-transparent p-5 pt-14">
                  <figcaption className="text-base font-extrabold text-white sm:text-lg">
                    {tile.title}
                  </figcaption>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${
                      tile.kind === 'real'
                        ? 'bg-accent text-white'
                        : 'bg-white/20 text-white backdrop-blur-sm'
                    }`}
                  >
                    {tile.kind === 'real' ? 'خروجی واقعی رومورا' : 'تصویر الهام‌بخش'}
                  </span>
                </div>
              </figure>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-6">
          <p className="text-center text-xs font-semibold text-inkWarm-secondary">
            تصاویر با برچسب «خروجی واقعی رومورا» مستقیماً از ویرایشگر سه‌بعدی رومورا
            رندر گرفته شده‌اند؛ سایر تصاویر برای الهام‌بخشی‌اند.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
