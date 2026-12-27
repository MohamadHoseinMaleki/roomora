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

export function useCurrentPath(): string {
  const [path, setPath] = useState(() => window.location.pathname);
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  return path;
}
