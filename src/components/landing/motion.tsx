// TASK039 motion foundation for the landing experience.
//
// - Reveal: IntersectionObserver-based fade/rise on first visibility
//   (CSS in index.css: .reveal / .is-visible).One-shot, no re-triggers.
// - usePrefersReducedMotion: gates parallax / scroll-driven animation;
//   consumers render the final static state instead.
// - Scroll progress is handled locally by the sections that need it
//   (Hero parallax, StorySection) with passive listeners on the landing
//   scroll container + rAF throttling, mutating refs directly — no
//   React re-render per scroll frame, transforms/opacity only.
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

export function Reveal({
  children,
  delay = 0,
  className = '',
  instant = false,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  /** render already-visible (hero entrance is handled by CSS keyframes) */
  instant?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (instant) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [instant]);
  return (
    <div
      ref={ref}
      className={`reveal ${instant ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/**
 * Find the scrollable landing container for an element (the landing page
 * scrolls inside its own full-height container because the editor shell
 * locks body overflow). Falls back to window scrolling.
 */
export function landingScroller(el: HTMLElement | null): HTMLElement | Window {
  const container = el?.closest<HTMLElement>('[data-landing-scroll]');
  return container ?? window;
}

/**
 * Subscribe to scroll progress of `targetRef` relative to a viewport
 * height of travel. `onProgress` receives 0..1 and is called at most
 * once per animation frame. The handler is kept in a ref so callers can
 * pass fresh closures without re-binding listeners.
 */
export function useScrollProgress(
  targetRef: RefObject<HTMLElement | null>,
  onProgress: (progress: number) => void,
  enabled = true,
): void {
  const handlerRef = useRef(onProgress);
  handlerRef.current = onProgress;
  useEffect(() => {
    if (!enabled) return;
    const target = targetRef.current;
    if (!target) return;
    const scroller = landingScroller(target);
    let raf = 0;
    const read = () => {
      raf = 0;
      const rect = target.getBoundingClientRect();
      const travel = target.offsetHeight - window.innerHeight;
      const progress =
        travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 0;
      handlerRef.current(progress);
    };
    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(read);
    };
    read();
    scroller.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      scroller.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [targetRef, enabled]);
}
