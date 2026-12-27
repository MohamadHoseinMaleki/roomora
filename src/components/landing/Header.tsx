// Landing header (TASK039): shared by the landing page and the feature
// detail pages. Sticky within the landing scroll container.
import { useState } from 'react';
import { ArrowLeft, Menu, Sofa, X } from 'lucide-react';
import { designLinkProps, scrollTopLinkProps, sectionLinkProps } from '@/lib/router';

export const NAV_LINKS = [
  { label: 'امکانات', href: '/#features' },
  { label: 'مراحل کار', href: '/#steps' },
  { label: 'نمونه فضاها', href: '/#showcase' },
  { label: 'مزایا', href: '/#benefits' },
];

const PRIMARY_BTN =
  'inline-flex items-center justify-center gap-2 rounded-full bg-accent px-7 py-3.5 text-base font-bold text-white shadow-warm-md transition hover:bg-accent-hover';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <a
          {...scrollTopLinkProps()}
          className="flex shrink-0 items-center gap-2.5"
          aria-label="رومورا — صفحه اصلی"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-white shadow-warm-md">
            <Sofa className="h-5 w-5" />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block text-lg font-extrabold text-inkWarm">
              رومورا{' '}
              <span className="hidden text-[11px] font-semibold tracking-[0.18em] text-accent min-[420px]:inline" dir="ltr">
                ROOMORA
              </span>
            </span>
            <span className="hidden text-[11px] text-inkWarm-secondary sm:block">
              استودیو طراحی داخلی سه‌بعدی
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="بخش‌های سایت">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              {...sectionLinkProps(link.href)}
              className="text-sm font-semibold text-inkWarm-secondary transition hover:text-accent"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a {...designLinkProps()} className={`${PRIMARY_BTN} whitespace-nowrap px-4 py-2.5 text-sm sm:px-5`}>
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
        <nav className="border-t border-line bg-surface px-4 py-3 md:hidden" aria-label="بخش‌های سایت">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              {...sectionLinkProps(link.href)}
              onClick={(e) => {
                sectionLinkProps(link.href).onClick(e);
                setMenuOpen(false);
              }}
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
