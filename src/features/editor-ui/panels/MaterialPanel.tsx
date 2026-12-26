import { Blinds, Check } from 'lucide-react';
import type { WallFinishOption } from '../../../contracts';
import { CURTAIN_COLORS, FLOOR_MATERIALS, WALL_COLORS, WALL_FINISHES } from '../../../data';
import { useRoomoraStore } from '../../../store';
import { Button, SectionHeader, Swatch } from '../../../components/ui';

function WallFinishPreview({
  finish,
  wallHex,
}: {
  finish: WallFinishOption;
  wallHex: string;
}) {
  let backgroundImage = 'none';
  if (finish.textureStyle === 'vertical-lines') {
    backgroundImage =
      'repeating-linear-gradient(90deg, rgba(30,28,25,0.16) 0 2px, transparent 2px 7px)';
  } else if (finish.textureStyle === 'brick') {
    backgroundImage =
      'repeating-linear-gradient(0deg, rgba(130,72,44,0.22) 0 1px, transparent 1px 8px), repeating-linear-gradient(90deg, rgba(130,72,44,0.16) 0 1px, transparent 1px 16px)';
  } else if (finish.textureStyle === 'linen') {
    backgroundImage =
      'repeating-linear-gradient(45deg, rgba(30,28,25,0.06) 0 1px, transparent 1px 5px), repeating-linear-gradient(-45deg, rgba(30,28,25,0.05) 0 1px, transparent 1px 5px)';
  } else if (finish.textureStyle === 'subtle-grain') {
    backgroundImage =
      'radial-gradient(rgba(30,28,25,0.11) 0.9px, transparent 0.9px)';
  } else if (finish.textureStyle === 'smooth') {
    backgroundImage =
      'linear-gradient(135deg, rgba(255,255,255,0.42) 0%, transparent 55%, rgba(0,0,0,0.05) 100%)';
  }

  return (
    <span
      className="h-10 w-10 shrink-0 rounded-[9px] border border-black/12 shadow-inner"
      style={{
        backgroundColor: wallHex,
        backgroundImage,
        backgroundSize: finish.textureStyle === 'subtle-grain' ? '6px 6px' : undefined,
      }}
    />
  );
}

export function MaterialPanel() {
  const { materials, curtain, updateMaterials, setActiveTab } = useRoomoraStore();
  const activeWallColor =
    WALL_COLORS.find((c) => c.id === materials.wallColorId) ?? WALL_COLORS[0];
  const activeWallFinish =
    WALL_FINISHES.find((f) => f.id === materials.wallFinishId) ?? WALL_FINISHES[0];
  const activeFloor =
    FLOOR_MATERIALS.find((f) => f.id === materials.floorMaterialId) ?? FLOOR_MATERIALS[0];
  const activeCurtain =
    CURTAIN_COLORS.find((c) => c.id === curtain.colorId) ?? CURTAIN_COLORS[0];

  return (
    <div className="space-y-6">
      {/* Live Palette Harmony Summary Card */}
      <section className="rounded-[var(--radius-lg)] border border-border bg-surface-subtle/65 p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-ink">ترکیب پالت فعلی</span>
          <span className="text-[10px] text-ink-muted">{activeWallFinish.name}</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-[var(--radius-sm)] border border-border bg-surface p-1.5 text-center">
            <span
              className="block h-6 w-full rounded-[5px] border border-black/10"
              style={{ backgroundColor: activeWallColor.hex }}
            />
            <span className="mt-1 block truncate text-[10px] font-medium text-ink-secondary">
              {activeWallColor.name}
            </span>
          </div>
          <div className="rounded-[var(--radius-sm)] border border-border bg-surface p-1.5 text-center">
            <span
              className="block h-6 w-full rounded-[5px] border border-black/10"
              style={{
                background: `linear-gradient(135deg, ${activeFloor.color} 0%, ${activeFloor.secondaryColor} 100%)`,
              }}
            />
            <span className="mt-1 block truncate text-[10px] font-medium text-ink-secondary">
              {activeFloor.name}
            </span>
          </div>
          <div className="rounded-[var(--radius-sm)] border border-border bg-surface p-1.5 text-center">
            <span
              className="block h-6 w-full rounded-[5px] border border-black/10"
              style={{ backgroundColor: activeCurtain.hex }}
            />
            <span className="mt-1 block truncate text-[10px] font-medium text-ink-secondary">
              {curtain.enabled ? activeCurtain.name : 'بدون پرده'}
            </span>
          </div>
        </div>
      </section>
      {/* Wall Color */}
      <section>
        <SectionHeader
          title="رنگ دیوارها"
          subtitle={`انتخاب فعلی: ${activeWallColor.name}`}
        />
        <div className="grid grid-cols-5 gap-y-3 gap-x-1.5 rounded-[var(--radius-lg)] border border-border bg-surface p-3">
          {WALL_COLORS.map((color) => (
            <Swatch
              key={color.id}
              label={color.name}
              color={color.hex}
              selected={materials.wallColorId === color.id}
              onClick={() => updateMaterials({ wallColorId: color.id })}
            />
          ))}
        </div>
      </section>

      {/* Wall Finish */}
      <section>
        <SectionHeader
          title="بافت و پوشش دیوار"
          subtitle="جنس سطح و بازتاب نور روی دیوارها"
        />
        <div className="space-y-2">
          {WALL_FINISHES.map((finish) => {
            const active = materials.wallFinishId === finish.id;
            return (
              <button
                key={finish.id}
                type="button"
                onClick={() => updateMaterials({ wallFinishId: finish.id })}
                className={[
                  'w-full flex items-center gap-3 rounded-[var(--radius-md)] border p-2.5 text-right transition-all duration-150',
                  active
                    ? 'border-accent bg-accent-soft/45 ring-1 ring-accent/20'
                    : 'border-border bg-surface hover:border-border-strong hover:bg-surface-subtle/50',
                ].join(' ')}
              >
                <WallFinishPreview finish={finish} wallHex={activeWallColor.hex} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-ink">{finish.name}</span>
                    <span className="text-[10px] text-ink-muted">{finish.sheenLabel}</span>
                  </div>
                  <p className="mt-0.5 text-[10px] text-ink-secondary line-clamp-1">
                    {finish.description}
                  </p>
                </div>
                {active && (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-white">
                    <Check className="h-3 w-3" strokeWidth={2.8} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Floor Materials */}
      <section>
        <SectionHeader
          title="متریال کف‌پوش"
          subtitle="الگوی کف بلافاصله در پیش‌نمایش تغییر می‌کند"
        />
        <div className="grid grid-cols-1 gap-2">
          {FLOOR_MATERIALS.map((floor) => (
            <Swatch
              key={floor.id}
              layout="tile"
              label={floor.name}
              subtitle={`${floor.roughnessHint} · ${floor.description}`}
              color={floor.color}
              secondaryColor={floor.secondaryColor}
              selected={materials.floorMaterialId === floor.id}
              onClick={() => updateMaterials({ floorMaterialId: floor.id })}
            />
          ))}
        </div>
      </section>

      {/* Curtain quick colors + link to dedicated CurtainPanel */}
      <section>
        <SectionHeader
          title="رنگ پرده"
          subtitle="برای مدل، قد و بازشو از پنل اختصاصی پرده استفاده کنید"
          action={
            <Button
              variant="ghost"
              size="sm"
              iconStart={<Blinds className="h-3.5 w-3.5" />}
              onClick={() => setActiveTab('curtains')}
            >
              مدیریت کامل
            </Button>
          }
        />
        <div className="grid grid-cols-4 gap-y-3 gap-x-2 rounded-[var(--radius-lg)] border border-border bg-surface p-3">
          {CURTAIN_COLORS.map((color) => (
            <Swatch
              key={color.id}
              label={color.name}
              color={color.hex}
              selected={materials.curtainColorId === color.id}
              onClick={() => updateMaterials({ curtainColorId: color.id })}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
