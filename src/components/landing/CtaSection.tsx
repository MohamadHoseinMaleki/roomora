// TASK039 final call-to-action panel.
import { ArrowLeft } from 'lucide-react';
import { designLinkProps } from '@/lib/router';
import { Reveal } from './motion';

export default function CtaSection() {
  return (
    <section id="cta" className="pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-accent px-6 py-16 text-center text-white shadow-warm-lg sm:px-12 sm:py-20">
            <div className="pointer-events-none absolute -top-28 -left-28 h-72 w-72 rounded-full bg-white/10" aria-hidden="true" />
            <div className="pointer-events-none absolute -right-20 -bottom-32 h-72 w-72 rounded-full bg-black/10" aria-hidden="true" />
            <div className="pointer-events-none absolute top-10 right-[16%] hidden h-16 w-16 rounded-full border-[10px] border-white/15 md:block" aria-hidden="true" />
            <h2 className="relative mx-auto max-w-2xl text-3xl leading-snug font-black sm:text-4xl sm:leading-snug">
              خانه‌ای را طراحی کن که همیشه در ذهنت بوده
            </h2>
            <p className="relative mx-auto mt-4 max-w-xl text-base leading-8 text-white/85">
              بدون نصب، بدون پیچیدگی؛ همین حالا اولین اتاقت را در سه‌بعدی بچین و نتیجه را
              زنده ببین.
            </p>
            <a
              {...designLinkProps()}
              className="relative mt-8 inline-flex items-center gap-2 rounded-full bg-white px-9 py-4 text-lg font-bold text-accent shadow-warm-lg transition hover:bg-[#fff4e8]"
            >
              همین حالا شروع کن
              <ArrowLeft className="h-5 w-5" />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
