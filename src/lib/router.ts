// TASK038 — minimal pathname routing (no router dependency).
//
// The app has exactly two top-level routes:
//   `/`       → LandingPage (marketing home)
//   `/design` → EditorPage (the existing 3D design workspace)
//
// `navigateTo` performs a History-API transition and notifies
// `useCurrentPath` subscribers via a synthetic popstate, so callers can
// soft-navigate without a full page reload (editor state, autosave timers
// and GLB caches survive; TASK033's beforeunload flush only matters for
// real document navigations). Direct loads of /design rely on the host's
// SPA fallback (Vite dev/preview provide it out of the box).
import { useEffect, useState } from 'react';

export function navigateTo(path: string): void {
  if (window.location.pathname !== path) {
    window.history.pushState({}, '', path);
  }
  window.dispatchEvent(new PopStateEvent('popstate'));
}

/** TASK039: extract the slug from `/features/<slug>` (or return null). */
export function featureSlugFromPath(path: string): string | null {
  if (!path.startsWith('/features/')) return null;
  const slug = path.slice('/features/'.length).split('/')[0];
  return slug.length > 0 ? slug : null;
}

/** Click handler factory for SPA navigation to the design workspace. */
export function designLinkProps(): {
  href: string;
  onClick: (e: React.MouseEvent) => void;
} {
  return {
    href: '/design',
    onClick: (e) => {
      e.preventDefault();
      navigateTo('/design');
    },
  };
}

/** Click handler: smooth-scroll the landing container back to the top. */
export function scrollTopLinkProps(): {
  href: string;
  onClick: (e: React.MouseEvent) => void;
} {
  return {
    href: '/',
    onClick: (e) => {
      e.preventDefault();
      const scroller = document.querySelector<HTMLElement>('[data-landing-scroll]');
      if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    },
  };
}

/**
 * TASK039: in-page section link (`/#features`). If the target section is
 * on the current page, smooth-scroll to it; otherwise fall through to a
 * normal navigation so cross-page links (from feature detail pages) work.
 */
export function sectionLinkProps(href: string): {
  href: string;
  onClick: (e: React.MouseEvent) => void;
} {
  return {
    href,
    onClick: (e) => {
      const id = href.split('#')[1];
      const el = id ? document.getElementById(id) : null;
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth' });
      }
    },
  };
}

export function useCurrentPath(): string {
  const [path, setPath] = useState(() => window.location.pathname);
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  return path;
}
