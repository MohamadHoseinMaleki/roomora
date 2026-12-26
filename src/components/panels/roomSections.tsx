// ---------------------------------------------------------------------------
// Room panel sections (extracted in Task 019 / S5 from RoomPanel.tsx).
// Each section is a self-subscribing canonical panel block reading/writing
// ONLY its own slice via useRoomoraStore. RoomPanel composes all six;
// the S5 workspace shell composes moh-style subsets per tab:
//   room tab -> RoomPresetsSection + RoomDimsSection
//   materials tab -> WallsSection + FloorSection
//   curtains tab -> CurtainSection
//   bathroom tab -> BathroomSection
// JSX, labels and store calls are verbatim from the pre-S5 RoomPanel.
// ---------------------------------------------------------------------------
import {
  Bath,
  BedDouble,
  Blinds,
  BrickWall,
  LayoutTemplate,
  PaintRoller,
  PanelsTopLeft,
  Ruler,
  Sofa,
} from 'lucide-react';
import { useRoomoraStore, DIM_LIMITS } from '@/store/useRoomoraStore';
import { ROOM_PRESETS } from '@/data/presets';
import {
  WALL_MATERIALS,
  FLOOR_MATERIALS,
  CURTAIN_MATERIALS,
  WALL_COLORS,
  FLOOR_COLORS,
  CURTAIN_COLORS,
  wallMaterialDef,
  floorMaterialDef,
} from '@/data/materials';
import type { RoomKind } from '@/store/types';
import { faNum } from '@/lib/utils';
import { ColorSwatches, MaterialChips, Section, SegmentedControl, Slider, Toggle } from '../ui';

const KIND_ICONS: Record<RoomKind, React.ReactNode> = {
  living: <Sofa size={15} />,
  bedroom: <BedDouble size={15} />,
  bathroom: <Bath size={15} />,
};

export function RoomPresetsSection() {
  const applyPreset = useRoomoraStore((s) => s.applyPreset);
  return (
    <Section
      title="چیدمان آماده"
        icon={<LayoutTemplate size={16} />}
      hint="با انتخاب یک چیدمان ایرانی آماده، ابعاد اتاق و مبلمان به‌صورت خودکار تنظیم می‌شود."
    >
      <div className="grid grid-cols-3 gap-2">
        {ROOM_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyPreset(preset)}
            className="flex flex-col items-center gap-1.5 rounded-xl border border-line bg-surface px-2 py-3 text-center transition hover:border-accent/50 hover:bg-accent-soft"
          >
            <span className="text-accent">
              {preset.kind === 'living' ? <Sofa size={20} /> : preset.kind === 'bedroom' ? <BedDouble size={20} /> : <Bath size={20} />}
            </span>
            <span className="text-[11px] font-bold leading-4 text-inkWarm">{preset.label}</span>
            <span className="text-[10px] leading-4 text-inkWarm-secondary">{preset.description}</span>
          </button>
        ))}
      </div>
    </Section>
  );
}

export function RoomDimsSection() {
  const kind = useRoomoraStore((s) => s.project.kind);
  const dims = useRoomoraStore((s) => s.project.dimensions);
  const setKind = useRoomoraStore((s) => s.setKind);
  const setDimensions = useRoomoraStore((s) => s.setDimensions);
  return (
    <Section title="نوع فضا و ابعاد اتاق" icon={<Ruler size={16} />}>
      <div className="mb-4">
        <SegmentedControl
          ariaLabel="نوع فضا"
          fullWidth
          options={[
            { value: 'living', label: 'پذیرایی', icon: KIND_ICONS.living },
            { value: 'bedroom', label: 'خواب', icon: KIND_ICONS.bedroom },
            { value: 'bathroom', label: 'حمام', icon: KIND_ICONS.bathroom },
          ]}
          value={kind}
          onChange={(id) => setKind(id as RoomKind)}
        />
      </div>
      <Slider
        label="عرض اتاق"
        value={dims.width}
        valueLabel={`${faNum(dims.width, 2)} متر`}
        min={DIM_LIMITS.width[0]}
        max={DIM_LIMITS.width[1]}
        step={0.1}
        onChange={(v) => setDimensions({ width: v })}
      />
      <Slider
        label="عمق اتاق"
        value={dims.depth}
        valueLabel={`${faNum(dims.depth, 2)} متر`}
        min={DIM_LIMITS.depth[0]}
        max={DIM_LIMITS.depth[1]}
        step={0.1}
        onChange={(v) => setDimensions({ depth: v })}
      />
      <Slider
        label="ارتفاع سقف"
        value={dims.height}
        valueLabel={`${faNum(dims.height, 2)} متر`}
        min={DIM_LIMITS.height[0]}
        max={DIM_LIMITS.height[1]}
        step={0.1}
        onChange={(v) => setDimensions({ height: v })}
      />
    </Section>
  );
}

export function WallsSection() {
  const wall = useRoomoraStore((s) => s.project.wall);
  const setWall = useRoomoraStore((s) => s.setWall);
  return (
    <Section title="دیوارها" icon={<BrickWall size={16} />}>
      <MaterialChips
        options={WALL_MATERIALS}
        value={wall.material}
        onChange={(id) => setWall({ material: id, color: wallMaterialDef(id).defaultColor })}
      />
      <ColorSwatches colors={WALL_COLORS} value={wall.color} onChange={(c) => setWall({ color: c })} />
    </Section>
  );
}

export function FloorSection() {
  const floor = useRoomoraStore((s) => s.project.floor);
  const setFloor = useRoomoraStore((s) => s.setFloor);
  return (
    <Section title="کف‌پوش" icon={<PanelsTopLeft size={16} />}>
      <MaterialChips
        options={FLOOR_MATERIALS}
        value={floor.material}
        onChange={(id) => setFloor({ material: id, color: floorMaterialDef(id).defaultColor })}
      />
      <ColorSwatches colors={FLOOR_COLORS} value={floor.color} onChange={(c) => setFloor({ color: c })} />
    </Section>
  );
}

export function CurtainSection() {
  const curtain = useRoomoraStore((s) => s.project.curtain);
  const setCurtain = useRoomoraStore((s) => s.setCurtain);
  return (
    <Section title="پرده پنجره" icon={<Blinds size={16} />}>
      <Toggle
        label="نمایش پرده"
        hint="پرده روی پنجره دیوار پشتی نمایش داده می‌شود"
        checked={curtain.enabled}
        onChange={(v) => setCurtain({ enabled: v })}
      />
      {curtain.enabled && (
        <div className="mt-3">
          <MaterialChips
            options={CURTAIN_MATERIALS}
            value={curtain.material}
            onChange={(id) => setCurtain({ material: id })}
          />
          <div className="mb-3">
            <ColorSwatches colors={CURTAIN_COLORS} value={curtain.color} onChange={(c) => setCurtain({ color: c })} />
          </div>
          <Slider
            label="باز بودن پرده"
            value={curtain.open}
            valueLabel={faNum(curtain.open, 2)}
            helperText="۰ = کاملاً بسته • ۱ = کاملاً باز"
            min={0}
            max={1}
            step={0.05}
            onChange={(v) => setCurtain({ open: v })}
          />
        </div>
      )}
    </Section>
  );
}

export function BathroomSection() {
  const bathroom = useRoomoraStore((s) => s.project.bathroom);
  const setBathroom = useRoomoraStore((s) => s.setBathroom);
  return (
    <Section
      title="سرویس بهداشتی"
      icon={<Bath size={16} />}
      hint="با فعال‌سازی، یک ناحیه مجزا در گوشه اتاق با تجهیزات انتخابی ساخته می‌شود."
    >
      <Toggle
        label="فعال‌سازی سرویس بهداشتی"
        checked={bathroom.enabled}
        onChange={(v) => setBathroom({ enabled: v })}
      />
      {bathroom.enabled && (
        <div className="mt-3 space-y-1">
          <Toggle label="وان حمام" checked={bathroom.hasBathtub} onChange={(v) => setBathroom({ hasBathtub: v })} />
          <Toggle label="روشویی و آینه" checked={bathroom.hasSink} onChange={(v) => setBathroom({ hasSink: v })} />
          <Toggle label="توالت" checked={bathroom.hasToilet} onChange={(v) => setBathroom({ hasToilet: v })} />
          <Toggle label="دوش" checked={bathroom.hasShower} onChange={(v) => setBathroom({ hasShower: v })} />
          <div className="pt-3">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-inkWarm-secondary">
              <PaintRoller size={13} className="text-accent" /> متریال کاشی دیوار
            </p>
            <MaterialChips
              options={WALL_MATERIALS}
              value={bathroom.wallMaterial}
              onChange={(id) => setBathroom({ wallMaterial: id, wallColor: wallMaterialDef(id).defaultColor })}
            />
            <ColorSwatches colors={WALL_COLORS} value={bathroom.wallColor} onChange={(c) => setBathroom({ wallColor: c })} />
          </div>
          <div className="pt-3">
            <p className="mb-2 text-xs font-medium text-inkWarm-secondary">کف سرویس</p>
            <MaterialChips
              options={FLOOR_MATERIALS}
              value={bathroom.floorMaterial}
              onChange={(id) => setBathroom({ floorMaterial: id, floorColor: floorMaterialDef(id).defaultColor })}
            />
            <ColorSwatches colors={FLOOR_COLORS} value={bathroom.floorColor} onChange={(c) => setBathroom({ floorColor: c })} />
          </div>
        </div>
      )}
    </Section>
  );
}
