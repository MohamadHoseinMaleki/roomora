import { Copy, RotateCw, Trash2, X } from 'lucide-react';
import { FURNITURE_COLORS, getCatalogItem } from '../../data/catalog';
import { useRoomStore } from '../../store/useRoomStore';
import { faMeters, faNumber, toFaDigits } from '../../lib/fa';

export function SelectedItemCard() {
  const selectedUid = useRoomStore((s) => s.selectedUid);
  const item = useRoomStore((s) => s.items.find((it) => it.uid === s.selectedUid) ?? null);
  const select = useRoomStore((s) => s.select);
  const rotateItem = useRoomStore((s) => s.rotateItem);
  const setItemColor = useRoomStore((s) => s.setItemColor);
  const duplicateItem = useRoomStore((s) => s.duplicateItem);
  const removeItem = useRoomStore((s) => s.removeItem);

  if (!selectedUid || !item) return null;
  const catalog = getCatalogItem(item.catalogId);

  return (
    <div className="absolute bottom-16 left-3 w-[calc(100%-6rem)] max-w-[320px] rounded-2xl border border-sand-300/80 bg-white/95 p-4 shadow-panel backdrop-blur sm:bottom-3 sm:left-3">
      <div className="mb-1 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-stone-800">{item.nameFa}</h3>
          <p className="text-[11px] text-stone-500">
            {catalog.categoryFa} · ابعاد {faMeters(catalog.size[0])} × {faMeters(catalog.size[1])}
          </p>
        </div>
        <button
          type="button"
          onClick={() => select(null)}
          title="لغو انتخاب"
          className="rounded-lg p-1 text-stone-400 transition hover:bg-sand-100 hover:text-stone-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3">
        <div className="mb-2 flex items-center justify-between text-xs text-stone-600">
          <span>زاویه چرخش: {toFaDigits(Math.round(item.rotationY))} درجه</span>
          <span>
            موقعیت: {faNumber(item.position[0])} و {faNumber(item.position[1])}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={360}
          step={5}
          value={Math.round(item.rotationY)}
          onChange={(e) => rotateItem(item.uid, Number(e.target.value))}
          aria-label="زاویه چرخش"
        />
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={() => rotateItem(item.uid, item.rotationY + 15)}
            className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-sand-100 px-2 py-1.5 text-xs text-stone-700 transition hover:bg-sand-200"
          >
            <RotateCw className="h-3.5 w-3.5" />
            ۱۵ درجه
          </button>
          <button
            type="button"
            onClick={() => rotateItem(item.uid, item.rotationY + 90)}
            className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-sand-100 px-2 py-1.5 text-xs text-stone-700 transition hover:bg-sand-200"
          >
            <RotateCw className="h-3.5 w-3.5" />
            ۹۰ درجه
          </button>
        </div>
      </div>

      <div className="mt-3">
        <p className="mb-2 text-xs font-medium text-stone-600">رنگ</p>
        <div className="flex flex-wrap items-center gap-1.5">
          {FURNITURE_COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              title={c.labelFa}
              onClick={() => setItemColor(item.uid, c.hex)}
              className={`h-7 w-7 rounded-full border-2 transition ${
                item.color.toLowerCase() === c.hex.toLowerCase()
                  ? 'scale-110 border-brand-600 shadow'
                  : 'border-white shadow ring-1 ring-stone-200 hover:scale-105'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
          <input
            type="color"
            className="color-well mr-1 h-8 w-8"
            value={item.color}
            onChange={(e) => setItemColor(item.uid, e.target.value)}
            title="رنگ سفارشی"
            aria-label="رنگ سفارشی"
          />
        </div>
      </div>

      <div className="mt-4 flex gap-2 border-t border-sand-200 pt-3">
        <button
          type="button"
          onClick={() => duplicateItem(item.uid)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-sand-300 px-2 py-2 text-xs font-medium text-stone-700 transition hover:bg-sand-100"
        >
          <Copy className="h-4 w-4" />
          تکثیر
        </button>
        <button
          type="button"
          onClick={() => removeItem(item.uid)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-red-50 px-2 py-2 text-xs font-medium text-red-700 transition hover:bg-red-100"
        >
          <Trash2 className="h-4 w-4" />
          حذف
        </button>
      </div>
      <p className="mt-2 text-[11px] leading-5 text-stone-400">
        جابه‌جایی با کلیدهای جهت‌دار · چرخش با کلید R · حذف با Delete
      </p>
    </div>
  );
}
