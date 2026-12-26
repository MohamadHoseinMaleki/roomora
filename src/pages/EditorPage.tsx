import { Header } from '@/components/Header';
import { ControlPanel } from '@/components/ControlPanel';
import { Viewport } from '@/scene/Viewport';
import { ErrorBoundary } from '@/components/ErrorBoundary';

/**
 * EditorPage — application shell layout (Task 001).
 *
 * Layout contract (Persian RTL):
 *  - Header on top (brand, project name, global actions).
 *  - Desktop/tablet (>= lg): control sidebar on the right (RTL start side),
 *    3D viewport filling the remaining space.
 *  - Mobile (< lg): viewport on top (46vh), control panel below it,
 *    scrolling independently.
 *
 * The shell owns layout ONLY. Feature state lives in the Zustand store;
 * 3D internals live behind <Viewport/>; panel features live in
 * src/components/panels/*. Do not add feature logic to this file.
 */
export default function EditorPage() {
  return (
    <div className="flex h-full flex-col bg-ink-900 text-slate-100">
      <Header />
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Control sidebar — in RTL this sits on the right on desktop */}
        <aside className="order-2 min-h-0 flex-1 border-t border-white/5 lg:order-1 lg:w-[350px] lg:flex-none lg:border-l lg:border-t-0">
          <ErrorBoundary title="پنل کنترل">
            <ControlPanel />
          </ErrorBoundary>
        </aside>
        {/* 3D viewport */}
        <main className="order-1 h-[46vh] min-h-[320px] shrink-0 lg:order-2 lg:h-auto lg:min-h-0 lg:flex-1">
          <ErrorBoundary title="صحنه سه‌بعدی">
            <Viewport />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
