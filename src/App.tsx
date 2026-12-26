import { useEffect } from 'react';
import { Header } from './components/panels/Header';
import { ControlPanel } from './components/panels/ControlPanel';
import { Viewport } from './components/Scene/Viewport';
import { useRoomStore } from './store/useRoomStore';

export default function App() {
  // میانبرهای صفحه‌کلید برای آیتم انتخاب‌شده: جهت‌نما جابه‌جایی، R چرخش، Delete حذف
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const state = useRoomStore.getState();
      const selectedUid = state.selectedUid;
      if (!selectedUid) return;

      const step = 0.1;
      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          state.nudgeItem(selectedUid, 0, -step);
          break;
        case 'ArrowDown':
          e.preventDefault();
          state.nudgeItem(selectedUid, 0, step);
          break;
        case 'ArrowLeft':
          e.preventDefault();
          state.nudgeItem(selectedUid, -step, 0);
          break;
        case 'ArrowRight':
          e.preventDefault();
          state.nudgeItem(selectedUid, step, 0);
          break;
        case 'Delete':
        case 'Backspace':
          state.removeItem(selectedUid);
          break;
        case 'r':
        case 'R': {
          const item = state.items.find((it) => it.uid === selectedUid);
          if (item) state.rotateItem(selectedUid, item.rotationY + 15);
          break;
        }
        case 'Escape':
          state.select(null);
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-sand-100">
      <Header />
      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col-reverse lg:flex-row">
        {/* پنل کنترل — در RTL سمت راست قرار می‌گیرد */}
        <aside className="w-full shrink-0 border-sand-300/80 bg-sand-50 lg:w-[384px] lg:border-l xl:w-[400px]">
          <div className="lg:sticky lg:top-[69px] lg:h-[calc(100vh-69px)]">
            <ControlPanel />
          </div>
        </aside>

        {/* نمای سه‌بعدی */}
        <section className="min-w-0 flex-1">
          <div className="h-[58vh] lg:h-[calc(100vh-69px)] lg:min-h-[520px]">
            <Viewport />
          </div>
        </section>
      </main>
    </div>
  );
}
