// TASK039 "how it works" — a four-step visual narrative matching the
// real workflow: pick a space → arrange furniture → tune dimensions →
// save & export.
import { Armchair, Camera, LayoutGrid, Ruler, type LucideIcon } from 'lucide-react';
import { Reveal } from './motion';

interface Step {
  icon: LucideIcon;
  title: string;
  body: string;
}

const STEPS: Step[] = [
  {
    icon: LayoutGrid,
    title: 'انتخاب فضا',
    body: 'ابعاد اتاق را انتخاب کن یا از چیدمان آمادهٔ ایرانی شروع کن؛ ناحیهٔ حمام را هم می‌توانی به فضا اضافه کنی.',
  },
  {
    icon: Armchair,
    title: 'چیدمان مبلمان',
    body: 'از کاتالوگ فارسی وسیله انتخاب کن و با موس یا لمس، دقیقاً سر جایش بگذار؛ جابه‌جایی همیشه داخل اتاق می‌ماند.',
  },
  {
    icon: Ruler,
    title: 'تنظیم ابعاد',
    body: 'مقیاس، ارتفاع و زاویهٔ چرخش هر وسیله را تنظیم کن و عدد دقیق ارتفاع را به متر در Inspector ببین.',
  },
  {
    icon: Camera,
    title: 'ذخیره و خروجی',
    body: 'پروژه‌ات خودکار ذخیره می‌شود؛ در پایان با یک کلیک از اتاقِ کاملت خروجی PNG بگیر.',
  },
];

export default function StepsSection() {
  return (
    <section id="steps" data-story-anchor className="bg-[#f3ead9]/60 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mb-14 text-center">
          <p className="mb-2 text-sm font-extrabold text-accent">مراحل کار</p>
          <h2 className="text-3xl font-black text-inkWarm sm:text-4xl">
            از ایده تا اتاقِ نهایی، در چهار قدم
          </h2>
        </Reveal>

        <ol className="relative grid gap-10 md:grid-cols-4 md:gap-6">
          {/* connecting trail (desktop) */}
          <div
            className="absolute top-9 right-[12%] left-[12%] hidden border-t-2 border-dashed border-accent/35 md:block"
            aria-hidden="true"
          />
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <Reveal key={step.title} delay={i * 120}>
                <li className="relative flex flex-col items-center text-center">
                  <span className="relative z-10 flex h-[72px] w-[72px] items-center justify-center rounded-full bg-surface text-accent shadow-warm-md ring-1 ring-black/5">
                    <Icon className="h-8 w-8" />
                    <span className="absolute -top-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-accent text-xs font-black text-white shadow-warm-md">
                      {toFaNum(i + 1)}
                    </span>
                  </span>
                  <h3 className="mt-5 text-lg font-extrabold text-inkWarm">{step.title}</h3>
                  <p className="mt-2 max-w-[260px] text-sm leading-7 text-inkWarm-secondary">
                    {step.body}
                  </p>
                </li>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function toFaNum(n: number): string {
  return String(n).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}
