// TASK039 scroll-driven storytelling: ONE continuous scene that builds
// itself as the user scrolls — empty room → walls/floor → furniture
// slides in → lamp & decor → the finished room → CTA.
//
// Implementation notes:
// - The section is 320vh tall; an inner panel is sticky at 100dvh.
// - Layer transforms are driven by useScrollProgress via refs (no React
//   re-render per scroll frame; transform/opacity only).
// - Chapter text switches at progress thresholds (state changes ~5×).
// - prefers-reduced-motion: static final scene + stacked chapter list.
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { designLinkProps } from '@/lib/router';
import {
  landingScroller,
  usePrefersReducedMotion,
  useScrollProgress,
} from './motion';

const svgBlock = { width: '100%', height: '100%', display: 'block' } as const;

function SofaSvg() {
  return (
    <svg viewBox="0 0 220 130" style={svgBlock} role="img" aria-label="مبل راحتی">
      <rect x="26" y="14" width="168" height="58" rx="16" fill="#9c4f30" />
      <rect x="40" y="24" width="66" height="42" rx="10" fill="#cd7350" />
      <rect x="114" y="24" width="66" height="42" rx="10" fill="#cd7350" />
      <rect x="14" y="58" width="192" height="34" rx="12" fill="#a34e2e" />
      <rect x="34" y="50" width="70" height="26" rx="9" fill="#d2794f" />
      <rect x="116" y="50" width="70" height="26" rx="9" fill="#d2794f" />
      <rect x="2" y="30" width="30" height="62" rx="14" fill="#9c4f30" />
      <rect x="188" y="30" width="30" height="62" rx="14" fill="#9c4f30" />
      <rect x="52" y="38" width="26" height="26" rx="6" fill="#f2e4c8" transform="rotate(-8 65 51)" />
      <rect x="146" y="36" width="26" height="26" rx="6" fill="#93a583" transform="rotate(9 159 49)" />
      <rect x="22" y="92" width="10" height="16" rx="3" fill="#6e3a22" />
      <rect x="188" y="92" width="10" height="16" rx="3" fill="#6e3a22" />
    </svg>
  );
}

function ArmchairSvg() {
  return (
    <svg viewBox="0 0 120 120" style={svgBlock} role="img" aria-label="صندلی راحتی">
      <rect x="18" y="12" width="84" height="52" rx="14" fill="#71835f" />
      <rect x="30" y="22" width="60" height="36" rx="9" fill="#93a583" />
      <rect x="10" y="52" width="100" height="30" rx="11" fill="#7d9268" />
      <rect x="26" y="46" width="68" height="24" rx="8" fill="#9cae89" />
      <rect x="0" y="28" width="24" height="54" rx="12" fill="#71835f" />
      <rect x="96" y="28" width="24" height="54" rx="12" fill="#71835f" />
      <rect x="48" y="32" width="24" height="24" rx="6" fill="#f2e4c8" transform="rotate(7 60 44)" />
      <rect x="14" y="82" width="9" height="14" rx="3" fill="#4f5f42" />
      <rect x="97" y="82" width="9" height="14" rx="3" fill="#4f5f42" />
    </svg>
  );
}

function ShelfSvg() {
  const books: Array<[number, number, string]> = [
    [10, 30, '#c96f4a'], [22, 38, '#d9a441'], [34, 26, '#5b7a99'],
    [46, 34, '#e8dcc3'], [58, 28, '#93a583'], [70, 36, '#b85c38'],
    [10, 34, '#7d8c6f'], [24, 26, '#e5cf9e'], [36, 38, '#a34e2e'],
  ];
  return (
    <svg viewBox="0 0 96 150" style={svgBlock} role="img" aria-label="قفسه کتاب">
      <rect x="4" y="4" width="88" height="142" rx="6" fill="#8a5a36" />
      <rect x="12" y="12" width="72" height="38" fill="#f7efe0" />
      <rect x="12" y="56" width="72" height="38" fill="#f7efe0" />
      <rect x="12" y="100" width="72" height="38" fill="#f7efe0" />
      {books.map(([x, h, c], i) => (
        <rect key={i} x={x} y={i < 6 ? 50 - h : 94 - h} width="10" height={h} rx="1.5" fill={c} />
      ))}
      <ellipse cx="64" cy="124" rx="9" ry="5" fill="#b85c38" />
      <path d="M64 124 q-2 -10 0 -16 q2 6 0 16" fill="#71915f" />
      <rect x="12" y="100" width="72" height="5" fill="#a57144" />
      <rect x="12" y="56" width="72" height="5" fill="#a57144" />
    </svg>
  );
}

function LampSvg() {
  return (
    <svg viewBox="0 0 80 170" style={svgBlock} role="img" aria-label="آباژور ایستاده">
      <path d="M18 14 L62 14 L70 58 L10 58 Z" fill="#f5d9a0" />
      <path d="M18 14 L62 14 L66 36 L14 36 Z" fill="#eec887" />
      <rect x="37" y="58" width="6" height="96" fill="#6b4a2f" />
      <ellipse cx="40" cy="158" rx="22" ry="6" fill="#6b4a2f" />
    </svg>
  );
}

function PlantSvg() {
  return (
    <svg viewBox="0 0 110 150" style={svgBlock} role="img" aria-label="گیاه آپارتمانی">
      <ellipse cx="55" cy="30" rx="10" ry="26" fill="#5f7d4f" transform="rotate(-18 55 56)" />
      <ellipse cx="55" cy="28" rx="9" ry="24" fill="#71915f" transform="rotate(16 55 52)" />
      <ellipse cx="55" cy="26" rx="9" ry="28" fill="#86a874" />
      <ellipse cx="34" cy="44" rx="8" ry="20" fill="#71915f" transform="rotate(-38 34 64)" />
      <ellipse cx="77" cy="44" rx="8" ry="20" fill="#5f7d4f" transform="rotate(38 77 64)" />
      <path d="M32 96 L78 96 L72 142 L38 142 Z" fill="#b85c38" />
      <rect x="28" y="88" width="54" height="12" rx="4" fill="#a34e2e" />
    </svg>
  );
}

function TableSvg() {
  return (
    <svg viewBox="0 0 170 96" style={svgBlock} role="img" aria-label="میز جلو مبلی">
      <rect x="8" y="34" width="154" height="12" rx="6" fill="#a5713f" />
      <rect x="20" y="46" width="8" height="40" fill="#7d552f" />
      <rect x="142" y="46" width="8" height="40" fill="#7d552f" />
      <rect x="34" y="24" width="42" height="9" rx="2" fill="#c96f4a" transform="rotate(-3 55 28)" />
      <rect x="38" y="15" width="34" height="9" rx="2" fill="#5b7a99" transform="rotate(2 55 19)" />
      <path d="M118 34 q0 -12 6 -16 q6 4 6 16 Z" fill="#93a583" />
      <circle cx="124" cy="12" r="5" fill="#d9a441" />
    </svg>
  );
}

function RugSvg() {
  return (
    <svg viewBox="0 0 300 110" style={svgBlock} role="img" aria-label="فرش">
      <rect x="4" y="8" width="292" height="94" rx="46" fill="#e8d9bd" />
      <rect x="18" y="20" width="264" height="70" rx="34" fill="none" stroke="#b85c38" strokeWidth="3" strokeDasharray="9 7" />
      <rect x="52" y="36" width="196" height="38" rx="18" fill="none" stroke="#c8a878" strokeWidth="2.5" />
    </svg>
  );
}

function ArtSvg() {
  return (
    <svg viewBox="0 0 120 90" style={svgBlock} role="img" aria-label="تابلو دیواری">
      <rect x="3" y="3" width="114" height="84" rx="4" fill="#7d552f" />
      <rect x="10" y="10" width="100" height="70" fill="#f7efe0" />
      <circle cx="60" cy="42" r="16" fill="#d97b4f" />
      <path d="M10 66 Q38 44 62 60 T110 58 L110 80 L10 80 Z" fill="#93a583" />
    </svg>
  );
}

interface Chapter {
  title: string;
  body: string;
  cta?: boolean;
}

const CHAPTERS: Chapter[] = [
  {
    title: 'از یک اتاق خالی شروع می‌کنی',
    body: 'دیوار، کف و نور طبیعی — بومِ خالی خانه‌ات آماده است. در رومورا ابعاد اتاق را انتخاب می‌کنی و فضا همان لحظه در سه‌بعدی شکل می‌گیرد.',
  },
  {
    title: 'مبلمان وارد صحنه می‌شود',
    body: 'از کاتالوگ فارسی انتخاب کن و در فضا بچین؛ جابه‌جایی با موس یا لمس، دقیق و روان — و وسیله‌ها همیشه داخل مرزهای اتاق می‌مانند.',
  },
  {
    title: 'جزئیات، روحِ فضا هستند',
    body: 'میز، آباژور و گیاه؛ با تنظیم ارتفاع و مقیاسِ هر وسیله، نسبت‌ها دقیقاً همان‌طور می‌شوند که در ذهنت است. حتی تغییرات کوچک، حس فضا را عوض می‌کند.',
  },
  {
    title: 'اتاقِ تو کامل شد',
    body: 'چیدمان نهایی را بچرخان و از هر زاویه ببین، در پروژه ذخیره کن و با یک کلیک خروجی PNG بگیر تا با خانواده و نصاب هم به اشتراک بگذاری.',
  },
  {
    title: 'حالا نوبتِ توست',
    body: 'خانه‌ای را طراحی کن که همیشه در ذهنت بوده؛ همین حالا اولین اتاقت را بچین.',
    cta: true,
  },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

export default function StorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageInnerRef = useRef<HTMLDivElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const floorRef = useRef<HTMLDivElement>(null);
  const rugRef = useRef<HTMLDivElement>(null);
  const sofaRef = useRef<HTMLDivElement>(null);
  const chairRef = useRef<HTMLDivElement>(null);
  const shelfRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const lampRef = useRef<HTMLDivElement>(null);
  const lampGlowRef = useRef<HTMLDivElement>(null);
  const plantRef = useRef<HTMLDivElement>(null);
  const finalGlowRef = useRef<HTMLDivElement>(null);
  const chapterRef = useRef(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  const applyProgress = (p: number) => {
    const seg = (a: number, b: number) => smooth(clamp01((p - a) / (b - a)));
    const set = (
      ref: React.RefObject<HTMLDivElement | null>,
      opacity: number,
      transform: string,
    ) => {
      const el = ref.current;
      if (!el) return;
      el.style.opacity = `${opacity}`;
      el.style.transform = transform;
    };
    const w = seg(0, 0.14);
    set(wallRef, w, `translateY(${(1 - w) * 14}px) scale(${1 + (1 - w) * 0.05})`);
    const f = seg(0.1, 0.26);
    set(floorRef, f, `translateY(${(1 - f) * 36}px)`);
    const r = seg(0.26, 0.4);
    set(rugRef, r, `scale(${0.92 + r * 0.08})`);
    const s = seg(0.3, 0.5);
    set(sofaRef, s, `translateX(${(1 - s) * 72}px)`);
    const c = seg(0.42, 0.6);
    set(chairRef, c, `translateX(${(1 - c) * -56}px)`);
    const sh = seg(0.46, 0.64);
    set(shelfRef, sh, `translateY(${(1 - sh) * 26}px)`);
    const t = seg(0.56, 0.72);
    set(tableRef, t, `translateY(${(1 - t) * 42}px)`);
    const l = seg(0.64, 0.8);
    set(lampRef, l, `translateY(${(1 - l) * 18}px)`);
    set(lampGlowRef, seg(0.72, 0.92) * 0.85, 'none');
    const pl = seg(0.7, 0.86);
    set(plantRef, pl, `scale(${0.75 + pl * 0.25})`);
    set(finalGlowRef, seg(0.84, 1) * 0.55, 'none');
    const stage = stageInnerRef.current;
    if (stage) stage.style.transform = `scale(${1 + seg(0.8, 1) * 0.025})`;
    const idx = Math.min(CHAPTERS.length - 1, Math.floor(p * CHAPTERS.length));
    if (idx !== chapterRef.current) {
      chapterRef.current = idx;
      setActiveChapter(idx);
    }
  };

  useScrollProgress(sectionRef, applyProgress, !reducedMotion);

  // Reduced motion: settle into the finished scene immediately.
  useEffect(() => {
    if (reducedMotion) applyProgress(1);
  }, [reducedMotion]);

  const scrollToChapter = (idx: number) => {
    const sec = sectionRef.current;
    if (!sec) return;
    const scroller = landingScroller(sec);
    const travel = sec.offsetHeight - window.innerHeight;
    const scrolled =
      scroller instanceof HTMLElement ? scroller.scrollTop : window.scrollY;
    const target =
      sec.getBoundingClientRect().top + scrolled + (idx / CHAPTERS.length) * travel;
    if (scroller instanceof HTMLElement) {
      scroller.scrollTo({ top: target, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: target, behavior: 'smooth' });
    }
  };

  const scene = (
    <div ref={stageInnerRef} className="story-layer relative aspect-[4/3] w-full overflow-hidden rounded-[1.75rem] shadow-warm-lg ring-1 ring-black/5 will-change-transform">
      {/* wall + window + art */}
      <div ref={wallRef} className="story-layer absolute inset-0 opacity-0" style={{ background: 'linear-gradient(180deg,#f8f0df 0%,#f1e5cc 78%,#ead9b8 100%)' }}>
        <div className="absolute top-[9%] left-[7%] w-[33%]">
          <div className="rounded-t-[999px] border-[6px] border-[#fff8ec] shadow-md" style={{ background: 'linear-gradient(180deg,#f9d976 0%,#f7e8c3 55%,#efe0bd 100%)' }}>
            <div className="relative aspect-[4/5]">
              <div className="absolute top-[16%] left-[18%] h-[22%] w-[26%] rounded-full bg-[#ffdf8e]" />
              <div className="absolute inset-x-0 top-0 bottom-0 mx-auto w-[6px] bg-[#fff8ec]" />
              <div className="absolute inset-y-0 left-1/2 hidden" />
              <div className="absolute inset-x-0 top-1/2 h-[6px] -translate-y-1/2 bg-[#fff8ec]" />
            </div>
          </div>
          <div className="mx-auto h-2.5 w-[112%] -translate-x-[6%] rounded bg-[#fff8ec] shadow-sm" />
        </div>
        <div className="absolute top-[13%] right-[27%] w-[19%]">
          <ArtSvg />
        </div>
        <div className="absolute right-[6%] bottom-[27%] w-[15%] opacity-70">
          <svg viewBox="0 0 60 80" style={svgBlock} aria-hidden="true">
            <circle cx="30" cy="26" r="12" fill="none" stroke="#b85c38" strokeWidth="5" />
            <path d="M10 74 Q30 44 50 74" fill="none" stroke="#93a583" strokeWidth="5" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      {/* floor */}
      <div ref={floorRef} className="story-layer absolute inset-x-0 bottom-0 h-[30%] opacity-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.10), rgba(0,0,0,0) 22%), repeating-linear-gradient(90deg,#b57f52 0 52px,#a57144 52px 54px), linear-gradient(180deg,#bd8a5c,#9a6a3e)',
          boxShadow: 'inset 0 10px 14px -8px rgba(90,55,20,0.55)',
        }}
      />

      {/* rug */}
      <div ref={rugRef} className="story-layer absolute right-[20%] bottom-[5%] left-[20%] h-[17%] opacity-0">
        <RugSvg />
      </div>

      {/* shelf (back right) */}
      <div ref={shelfRef} className="story-layer absolute top-[16%] right-[3%] w-[17%] opacity-0">
        <ShelfSvg />
      </div>

      {/* sofa */}
      <div ref={sofaRef} className="story-layer absolute bottom-[15%] left-[27%] w-[47%] opacity-0">
        <SofaSvg />
      </div>

      {/* armchair */}
      <div ref={chairRef} className="story-layer absolute bottom-[13%] left-[5%] w-[21%] opacity-0">
        <ArmchairSvg />
      </div>

      {/* coffee table */}
      <div ref={tableRef} className="story-layer absolute bottom-[3%] left-[38%] w-[30%] opacity-0">
        <TableSvg />
      </div>

      {/* lamp + glow */}
      <div ref={lampGlowRef} className="story-layer pointer-events-none absolute bottom-[34%] left-[19%] h-[38%] w-[22%] rounded-full opacity-0"
        style={{ background: 'radial-gradient(circle, rgba(255,214,140,0.75) 0%, rgba(255,214,140,0) 68%)' }}
      />
      <div ref={lampRef} className="story-layer absolute bottom-[12%] left-[22.5%] w-[11%] opacity-0">
        <LampSvg />
      </div>

      {/* plant */}
      <div ref={plantRef} className="story-layer absolute right-[7%] bottom-[9%] w-[15%] origin-bottom opacity-0">
        <PlantSvg />
      </div>

      {/* finishing light */}
      <div ref={finalGlowRef} className="story-layer pointer-events-none absolute inset-0 opacity-0"
        style={{ background: 'radial-gradient(ellipse at 50% 42%, rgba(255,225,170,0.5) 0%, rgba(255,225,170,0) 62%)' }}
      />
    </div>
  );

  const chapterBlock = (ch: Chapter, i: number, active: boolean, interactive: boolean) => (
    <article
      key={i}
      className={interactive ? 'story-chapter absolute inset-0' : ''}
      style={
        interactive
          ? {
              opacity: active ? 1 : 0,
              transform: active ? 'translateY(0)' : 'translateY(14px)',
              pointerEvents: active ? ('auto' as const) : ('none' as const),
            }
          : undefined
      }
      aria-hidden={interactive ? !active : undefined}
    >
      <p className="mb-2 text-xs font-extrabold tracking-wide text-accent">
        گام {toFaNum(i + 1)} از {toFaNum(CHAPTERS.length)}
      </p>
      <h3 className="text-2xl font-black text-inkWarm sm:text-3xl">{ch.title}</h3>
      <p className="mt-3 text-base leading-8 text-inkWarm-secondary">{ch.body}</p>
      {ch.cta && (
        <a
          {...designLinkProps()}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-base font-bold text-white shadow-warm-md transition hover:bg-accent-hover"
        >
          همین حالا شروع کن
          <ArrowLeft className="h-5 w-5" />
        </a>
      )}
    </article>
  );

  return (
    <section
      id="story"
      ref={sectionRef}
      data-story-anchor
      className="relative"
      style={reducedMotion ? undefined : { height: '320vh' }}
      aria-label="داستان طراحی اتاق"
    >
      <div
        className={
          reducedMotion
            ? 'relative py-16 sm:py-20'
            : 'sticky top-0 flex h-[100dvh] items-center'
        }
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="mb-6 text-center sm:mb-10">
            <p className="mb-2 inline-flex items-center gap-2 text-sm font-extrabold text-accent">
              <Sparkles className="h-4 w-4" />
              داستان یک طراحی
            </p>
            <h2 className="text-3xl font-black text-inkWarm sm:text-4xl">
              از اتاقِ خالی تا خانه‌ای که دوستش داری
            </h2>
            {!reducedMotion && (
              <p className="mt-2 text-sm font-semibold text-inkWarm-secondary">
                اسکرول کن و ببین چطور فضا ساخته می‌شود
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-6 md:grid md:grid-cols-[1fr_1.15fr] md:items-center md:gap-12">
            <div className="relative">
              {reducedMotion ? (
                <div className="space-y-8">
                  {CHAPTERS.map((ch, i) => chapterBlock(ch, i, true, false))}
                </div>
              ) : (
                <div className="relative min-h-[210px] sm:min-h-[190px]">
                  {CHAPTERS.map((ch, i) =>
                    chapterBlock(ch, i, activeChapter === i, true),
                  )}
                </div>
              )}
              {!reducedMotion && (
                <div className="mt-5 flex items-center gap-2" role="tablist" aria-label="مراحل داستان">
                  {CHAPTERS.map((ch, i) => (
                    <button
                      key={ch.title}
                      type="button"
                      role="tab"
                      aria-selected={activeChapter === i}
                      aria-label={ch.title}
                      onClick={() => scrollToChapter(i)}
                      className={`h-2.5 rounded-full transition-all duration-300 ${
                        activeChapter === i ? 'w-9 bg-accent' : 'w-2.5 bg-line hover:bg-accent/50'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
            <div className="mx-auto w-full max-w-[560px]">{scene}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

function toFaNum(n: number): string {
  return String(n).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}
