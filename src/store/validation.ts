import type {
  CurtainMaterial,
  DesignProject,
  FloorMaterial,
  FurnitureItem,
  FurnitureType,
  LightingPresetId,
  WallMaterial,
} from '@/shared/contracts';
import { FURNITURE } from '@/data/furniture';
import { CURTAIN_MATERIALS, FLOOR_MATERIALS, WALL_MATERIALS } from '@/data/materials';
import { clamp, uid } from '@/lib/utils';
import { clampItemInside } from './slices/furnitureSlice';
import { clampDimensions } from './slices/roomSlice';

// ---------------------------------------------------------------------------
// Project validation / normalisation (Task 005)
// ---------------------------------------------------------------------------
// Single gate through which ALL untrusted project data flows:
// localStorage (any schema version) and imported JSON files.
// `normalizeProject` never throws:
//   - fundamentally invalid input  -> { ok:false, errors:[fa messages] }
//   - salvageable input            -> { ok:true, project, warnings }
//     (unknown enum -> default, bad colour -> default, bad furniture item
//      -> dropped, out-of-range numbers -> clamped into contract limits)
// Callers: persistence/projectStorage (load) and ProjectPanel (import).
// The store's `loadProject` also re-normalises defensively.
// ---------------------------------------------------------------------------

export type NormalizeResult =
  | { ok: true; project: DesignProject; warnings: string[] }
  | { ok: false; errors: string[] };

type Rec = Record<string, unknown>;

const HEX_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const ROOM_KINDS = ['living', 'bedroom', 'bathroom'] as const;
const LIGHTING_IDS = ['morning', 'noon', 'evening', 'night', 'warm', 'cool'] as const;
const WALL_IDS = new Set(WALL_MATERIALS.map((m) => m.id));
const FLOOR_IDS = new Set(FLOOR_MATERIALS.map((m) => m.id));
const CURTAIN_IDS = new Set(CURTAIN_MATERIALS.map((m) => m.id));

function isRecord(v: unknown): v is Rec {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function pickEnum<T extends string>(
  value: unknown,
  allowed: ReadonlySet<T> | readonly T[],
  fallback: T,
  warnings: string[],
  label: string,
): T {
  const set = allowed instanceof Set ? allowed : new Set<string>(allowed as readonly string[]);
  if (typeof value === 'string' && set.has(value as T)) return value as T;
  if (value !== undefined) warnings.push(`مقدار «${label}» نامعتبر بود و به پیش‌فرض برگشت.`);
  return fallback;
}

function pickColor(value: unknown, fallback: string, warnings: string[], label: string): string {
  if (typeof value === 'string' && HEX_RE.test(value)) return value;
  if (value !== undefined) warnings.push(`رنگ «${label}» نامعتبر بود و به پیش‌فرض برگشت.`);
  return fallback;
}

function pickBool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function normalizeFurnitureItem(raw: unknown, warnings: string[]): FurnitureItem | null {
  if (!isRecord(raw)) {
    warnings.push('یک جزء مبلمان نامعتبر بود و حذف شد.');
    return null;
  }
  const type = raw.type;
  if (typeof type !== 'string' || !(type in FURNITURE)) {
    warnings.push('یک جزء با نوع ناشناخته حذف شد.');
    return null;
  }
  const pos = raw.position;
  if (!Array.isArray(pos) || pos.length !== 3 || !pos.every(isFiniteNumber)) {
    warnings.push('موقعیت یک جزء نامعتبر بود و آن جزء حذف شد.');
    return null;
  }
  const item: FurnitureItem = {
    id: typeof raw.id === 'string' && raw.id.length > 0 ? raw.id : uid(),
    type: type as FurnitureType,
    position: [pos[0], Math.max(0, pos[1]), pos[2]],
    rotationY: isFiniteNumber(raw.rotationY) ? raw.rotationY : 0,
    scale: isFiniteNumber(raw.scale) ? clamp(raw.scale, 0.5, 1.9) : 1,
  };
  // TASK038: independent height multiplier — preserved when finite,
  // clamped like scale; absent stays absent (means 1), so older saved
  // projects load unchanged.
  if (isFiniteNumber(raw.heightScale)) item.heightScale = clamp(raw.heightScale, 0.5, 1.9);
  if (typeof raw.color === 'string' && HEX_RE.test(raw.color)) item.color = raw.color;
  return item;
}

export function normalizeProject(input: unknown, defaults: DesignProject): NormalizeResult {
  if (!isRecord(input)) {
    return { ok: false, errors: ['این داده یک پروژه رومورا نیست.'] };
  }
  if (!isRecord(input.dimensions)) {
    return { ok: false, errors: ['بخش ابعاد اتاق در فایل پروژه وجود ندارد یا خراب است.'] };
  }

  const warnings: string[] = [];
  const d = defaults;

  const dimensions = clampDimensions(d.dimensions, {
    width: isFiniteNumber(input.dimensions.width) ? input.dimensions.width : undefined,
    depth: isFiniteNumber(input.dimensions.depth) ? input.dimensions.depth : undefined,
    height: isFiniteNumber(input.dimensions.height) ? input.dimensions.height : undefined,
  });
  if (
    !isFiniteNumber(input.dimensions.width) ||
    !isFiniteNumber(input.dimensions.depth) ||
    !isFiniteNumber(input.dimensions.height)
  ) {
    warnings.push('بخشی از ابعاد اتاق نامعتبر بود و با ابعاد پیش‌فرض تکمیل شد.');
  }

  const wallIn = isRecord(input.wall) ? input.wall : {};
  const floorIn = isRecord(input.floor) ? input.floor : {};
  const curtainIn = isRecord(input.curtain) ? input.curtain : {};
  const bathIn = isRecord(input.bathroom) ? input.bathroom : {};

  const wall = {
    material: pickEnum<WallMaterial>(wallIn.material, WALL_IDS, d.wall.material, warnings, 'متریال دیوار'),
    color: pickColor(wallIn.color, d.wall.color, warnings, 'دیوار'),
  };
  const floor = {
    material: pickEnum<FloorMaterial>(floorIn.material, FLOOR_IDS, d.floor.material, warnings, 'متریال کف'),
    color: pickColor(floorIn.color, d.floor.color, warnings, 'کف'),
  };
  const curtain = {
    enabled: pickBool(curtainIn.enabled, d.curtain.enabled),
    material: pickEnum<CurtainMaterial>(curtainIn.material, CURTAIN_IDS, d.curtain.material, warnings, 'متریال پرده'),
    color: pickColor(curtainIn.color, d.curtain.color, warnings, 'پرده'),
    open: isFiniteNumber(curtainIn.open) ? clamp(curtainIn.open, 0, 1) : d.curtain.open,
  };
  const bathroom = {
    enabled: pickBool(bathIn.enabled, d.bathroom.enabled),
    wallColor: pickColor(bathIn.wallColor, d.bathroom.wallColor, warnings, 'کاشی سرویس'),
    wallMaterial: pickEnum<WallMaterial>(bathIn.wallMaterial, WALL_IDS, d.bathroom.wallMaterial, warnings, 'متریال دیوار سرویس'),
    floorColor: pickColor(bathIn.floorColor, d.bathroom.floorColor, warnings, 'کف سرویس'),
    floorMaterial: pickEnum<FloorMaterial>(bathIn.floorMaterial, FLOOR_IDS, d.bathroom.floorMaterial, warnings, 'متریال کف سرویس'),
    hasToilet: pickBool(bathIn.hasToilet, d.bathroom.hasToilet),
    hasSink: pickBool(bathIn.hasSink, d.bathroom.hasSink),
    hasBathtub: pickBool(bathIn.hasBathtub, d.bathroom.hasBathtub),
    hasShower: pickBool(bathIn.hasShower, d.bathroom.hasShower),
    hasMirror: pickBool(bathIn.hasMirror, d.bathroom.hasMirror),
  };

  let furniture: FurnitureItem[] = [];
  if (Array.isArray(input.furniture)) {
    furniture = input.furniture
      .map((raw) => normalizeFurnitureItem(raw, warnings))
      .filter((it): it is FurnitureItem => it !== null)
      .map((it) => clampItemInside(it, dimensions));
  } else if (input.furniture !== undefined) {
    warnings.push('فهرست مبلمان نامعتبر بود؛ صحنه خالی بارگذاری می‌شود.');
  }

  const now = Date.now();
  const project: DesignProject = {
    id: typeof input.id === 'string' && input.id.length > 0 ? input.id : d.id,
    name: typeof input.name === 'string' && input.name.trim().length > 0 ? input.name : d.name,
    createdAt: isFiniteNumber(input.createdAt) ? input.createdAt : d.createdAt,
    updatedAt: isFiniteNumber(input.updatedAt) ? input.updatedAt : now,
    kind: pickEnum(input.kind, ROOM_KINDS, d.kind, warnings, 'نوع فضا'),
    dimensions,
    wall,
    floor,
    curtain,
    bathroom,
    lighting: pickEnum<LightingPresetId>(input.lighting, LIGHTING_IDS, d.lighting, warnings, 'حالت نور'),
    furniture,
  };

  return { ok: true, project, warnings };
}
