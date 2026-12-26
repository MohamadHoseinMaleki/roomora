import { useMemo, useState } from 'react';
import { Armchair, Plus, RotateCw, Search, Trash2 } from 'lucide-react';
import type { FurnitureCatalogItem, FurnitureCategory } from '../../../contracts';
import { FURNITURE_CATALOG, FURNITURE_CATEGORIES } from '../../../data';
import { useRoomoraStore } from '../../../store';
import { formatDegrees, toPersianDigits } from '../../../utils/format';
import { Button, EmptyState, IconButton, Input, SectionHeader } from '../../../components/ui';

function FurnitureMiniIcon({ item }: { item: FurnitureCatalogItem }) {
  const fill = item.defaultColor;
  return (
    <svg viewBox="0 0 64 48" className="h-10 w-12 shrink-0" aria-hidden="true">
      <rect width="64" height="48" rx="10" fill="#F2EFE9" />
      {item.shapeHint === 'sofa' && (
        <g>
          <rect x="11" y="18" width="42" height="16" rx="5" fill={fill} stroke="rgba(30,28,25,0.22)" />
          <rect x="11" y="27" width="42" height="7" rx="3" fill="rgba(30,28,25,0.16)" />
        </g>
      )}
      {item.shapeHint === 'armchair' && (
        <rect x="20" y="14" width="24" height="22" rx="7" fill={fill} stroke="rgba(30,28,25,0.22)" />
      )}
      {item.shapeHint === 'bed' && (
        <g>
          <rect x="15" y="9" width="34" height="30" rx="5" fill={fill} stroke="rgba(30,28,25,0.22)" />
          <rect x="19" y="13" width="12" height="7" rx="3" fill="#FFFFFF" />
          <rect x="33" y="13" width="12" height="7" rx="3" fill="#FFFFFF" />
        </g>
      )}
      {item.shapeHint === 'table-round' && (
        <circle cx="32" cy="24" r="13" fill={fill} stroke="rgba(30,28,25,0.22)" />
      )}
      {item.shapeHint === 'table-rect' && (
        <rect x="14" y="14" width="36" height="20" rx="4" fill={fill} stroke="rgba(30,28,25,0.22)" />
      )}
      {item.shapeHint === 'chair' && (
        <rect x="21" y="14" width="22" height="20" rx="6" fill={fill} stroke="rgba(30,28,25,0.22)" />
      )}
      {item.shapeHint === 'wardrobe' && (
        <g>
          <rect x="14" y="11" width="36" height="26" rx="4" fill={fill} stroke="rgba(30,28,25,0.22)" />
          <line x1="32" y1="11" x2="32" y2="37" stroke="rgba(30,28,25,0.25)" strokeWidth="1.5" />
        </g>
      )}
      {item.shapeHint === 'bookshelf' && (
        <g>
          <rect x="16" y="10" width="32" height="28" rx="3" fill={fill} stroke="rgba(30,28,25,0.22)" />
          <line x1="16" y1="19" x2="48" y2="19" stroke="#F2EFE9" strokeWidth="2" />
          <line x1="16" y1="29" x2="48" y2="29" stroke="#F2EFE9" strokeWidth="2" />
        </g>
      )}
      {item.shapeHint === 'rug' && (
        <g>
          <rect x="10" y="12" width="44" height="24" rx="2" fill={fill} opacity="0.88" />
          <rect x="15" y="16" width="34" height="16" rx="1" fill="none" stroke="#F4EFE6" strokeWidth="1.5" />
        </g>
      )}
      {item.shapeHint === 'plant' && (
        <g>
          <circle cx="32" cy="24" r="11" fill={fill} />
          <circle cx="32" cy="24" r="5" fill="#3B5336" opacity="0.6" />
        </g>
      )}
      {item.shapeHint === 'lamp' && (
        <g>
          <circle cx="32" cy="24" r="13" fill="#FDE6A6" opacity="0.65" />
          <circle cx="32" cy="24" r="6" fill={fill} stroke="rgba(30,28,25,0.2)" />
        </g>
      )}
      {item.shapeHint === 'mirror' && (
        <rect x="23" y="8" width="18" height="32" rx="9" fill="#DCE9EE" stroke={fill} strokeWidth="2.5" />
      )}
      {item.shapeHint === 'art' && (
        <g>
          <rect x="15" y="12" width="34" height="24" rx="3" fill="#FFFFFF" stroke="rgba(30,28,25,0.25)" />
          <circle cx="28" cy="24" r="6" fill={fill} />
          <rect x="36" y="18" width="8" height="12" rx="2" fill="#3D6E74" opacity="0.8" />
        </g>
      )}
    </svg>
  );
}

export function FurniturePanel() {
  const {
    furniture,
    selectedFurnitureId,
    addFurniture,
    selectFurniture,
    rotateFurniture,
    removeFurniture,
    clearFurniture,
    openConfirm,
  } = useRoomoraStore();

  const [category, setCategory] = useState<FurnitureCategory | 'all'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FURNITURE_CATALOG.filter((item) => {
      const catMatch = category === 'all' || item.category === category;
      const qMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.style.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [category, query]);

  const handleClearAll = () => {
    openConfirm({
      title: 'پاک کردن تمام مبلمان؟',
      description: `همه ${toPersianDigits(furniture.length)} وسیله چیده‌شده از اتاق حذف خواهند شد. امکان بازگردانی با دکمه Undo وجود دارد.`,
      confirmLabel: 'پاک کردن همه',
      tone: 'danger',
      onConfirm: clearFurniture,
    });
  };

  return (
    <div className="space-y-5">
      {/* Search + category filter */}
      <div className="space-y-3">
        <Input
          placeholder="جستجو در کاتالوگ مبلمان…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          iconStart={<Search className="h-4 w-4" />}
          aria-label="جستجو در مبلمان"
        />

        <div className="flex flex-wrap gap-1.5">
          {FURNITURE_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={[
                  'rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all duration-150',
                  active
                    ? 'border-accent bg-accent text-white shadow-[var(--shadow-xs)]'
                    : 'border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink',
                ].join(' ')}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Catalog cards */}
      <section>
        <SectionHeader
          title="کاتالوگ مبلمان و دکوراتیو"
          subtitle={`${toPersianDigits(filtered.length)} مورد موجود — آماده افزودن به پلان`}
        />

        {filtered.length === 0 ? (
          <EmptyState
            compact
            icon={<Armchair className="h-5 w-5" />}
            title="موردی پیدا نشد"
            description="عبارت جستجو یا دسته‌بندی انتخاب‌شده را تغییر دهید."
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setQuery('');
                  setCategory('all');
                }}
              >
                نمایش همه موارد
              </Button>
            }
          />
        ) : (
          <div className="space-y-2">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="group flex items-center gap-2.5 rounded-[var(--radius-lg)] border border-border bg-surface p-2.5 transition-all hover:border-border-strong hover:shadow-[var(--shadow-xs)]"
              >
                <FurnitureMiniIcon item={item} />
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-bold text-ink truncate">{item.name}</h4>
                  <p className="mt-0.5 text-[10px] text-ink-secondary line-clamp-1">
                    {item.description}
                  </p>
                  <p className="mt-1 text-[10px] text-ink-muted tabular-nums flex items-center gap-2 flex-wrap">
                    <span>
                      {toPersianDigits(item.width)}×{toPersianDigits(item.depth)} متر · {item.style}
                    </span>
                    <span className="inline-flex items-center gap-0.5">
                      {item.colorOptions.slice(0, 4).map((hex) => (
                        <span
                          key={hex}
                          className="h-2.5 w-2.5 rounded-full border border-black/15"
                          style={{ backgroundColor: hex }}
                          aria-hidden="true"
                        />
                      ))}
                    </span>
                  </p>
                </div>
                <IconButton
                  label={`افزودن ${item.name}`}
                  size="sm"
                  variant="subtle"
                  onClick={() => addFurniture(item.id)}
                  className="hover:!bg-accent hover:!text-white"
                >
                  <Plus className="h-4 w-4" />
                </IconButton>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Placed Items List */}
      <section className="pt-2 border-t border-border">
        <SectionHeader
          title={`اشیای چیده‌شده (${toPersianDigits(furniture.length)})`}
          subtitle="برای ویرایش، روی هر مورد کلیک کنید"
          action={
            furniture.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="text-[11px] font-medium text-danger hover:underline"
              >
                حذف همه
              </button>
            )
          }
        />

        {furniture.length === 0 ? (
          <EmptyState
            compact
            icon={<Armchair className="h-5 w-5" />}
            title="فضا هنوز خالی است"
            description="از کاتالوگ بالا مبل، تخت، میز یا اشیای دکوراتیو اضافه کنید."
          />
        ) : (
          <div className="space-y-1.5">
            {furniture.map((item) => {
              const selected = selectedFurnitureId === item.instanceId;
              return (
                <div
                  key={item.instanceId}
                  onClick={() => selectFurniture(item.instanceId)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') selectFurniture(item.instanceId);
                  }}
                  className={[
                    'flex items-center justify-between gap-2 rounded-[var(--radius-md)] border px-2.5 py-2 transition-all cursor-pointer',
                    selected
                      ? 'border-accent bg-accent-soft/50'
                      : 'border-border bg-surface hover:border-border-strong',
                  ].join(' ')}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-3 w-3 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-ink truncate">
                        {item.label}
                        {item.locked ? ' (قفل)' : ''}
                      </p>
                      <p className="text-[10px] text-ink-muted tabular-nums">
                        زاویه {formatDegrees(item.rotation)} · مقیاس {toPersianDigits(Math.round((item.scale ?? 1) * 100))}٪
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <IconButton
                      label="چرخش ۴۵ درجه"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        rotateFurniture(item.instanceId, item.rotation + 45);
                      }}
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                    </IconButton>
                    <IconButton
                      label="حذف وسیله"
                      size="sm"
                      variant="danger"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFurniture(item.instanceId);
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </IconButton>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
