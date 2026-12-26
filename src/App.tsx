import { RoomCanvas } from './features/scene/RoomCanvas';
import { RoomControls } from './features/controls/RoomControls';
import { Sofa } from 'lucide-react';

export default function App() {
  return (
    <div className="flex h-full w-full flex-col bg-brand-50">
      <header className="flex items-center justify-between border-b border-black/10 bg-white px-4 py-3 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-600 text-white">
            <Sofa size={18} />
          </span>
          <div className="text-right">
            <h1 className="text-base font-extrabold leading-tight text-brand-900">رومورا</h1>
            <p className="text-[11px] leading-tight text-brand-700">طراحی سه‌بعدی داخلی اتاق</p>
          </div>
        </div>
        <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-medium text-brand-700">
          موتور سه‌بعدی — نسخه آزمایشی
        </span>
      </header>

      <main className="flex min-h-0 flex-1 flex-col-reverse md:flex-row">
        {/* Control panel (RTL side) */}
        <div className="w-full md:w-80 md:min-w-[20rem] shrink-0 border-t md:border-t-0 md:border-r border-black/10">
          <RoomControls />
        </div>

        {/* 3D viewport */}
        <div className="relative min-h-[50vh] flex-1 bg-gradient-to-b from-[#e7edf2] to-[#d6dee6]">
          <RoomCanvas />
          <div className="pointer-events-none absolute bottom-3 right-3 rounded-lg bg-black/45 px-3 py-1.5 text-[11px] text-white">
            بزرگ‌نمایی: چرخ ماوس · چرخش: کلیک چپ · جابه‌جایی: کلیک راست · انتخاب مبلمان: کلیک
          </div>
        </div>
      </main>
    </div>
  );
}
