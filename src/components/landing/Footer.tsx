// Landing footer (TASK039): shared by landing + feature detail pages.
import { ArrowLeft, Sofa } from 'lucide-react';
import { designLinkProps, scrollTopLinkProps, sectionLinkProps } from '@/lib/router';
import { NAV_LINKS } from './Header';

export default function Footer() {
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
            {...designLinkProps()}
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
              <a {...scrollTopLinkProps()} className="text-[#cbbfa9] transition hover:text-white">
                صفحه اصلی
              </a>
            </li>
            <li>
              <a {...designLinkProps()} className="text-[#cbbfa9] transition hover:text-white">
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
                <a {...sectionLinkProps(link.href)} className="text-[#cbbfa9] transition hover:text-white">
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
