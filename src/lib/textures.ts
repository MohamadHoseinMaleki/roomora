import * as THREE from 'three';
import type { FloorMaterialId, WallMaterialId } from '../types';

export type PatternKind =
  | 'wood'
  | 'parquet'
  | 'tile'
  | 'bathTile'
  | 'carpet'
  | 'marble'
  | 'brick'
  | 'panel'
  | 'plain'
  // Task 008
  | 'damask'
  | 'wallpaperFloral'
  | 'wallpaperGeo'
  | 'stone';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = Number.parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/** تیره/روشن کردن رنگ هگز؛ percent بین ۱۰۰- تا ۱۰۰+ */
export function shadeHex(hex: string, percent: number): string {
  const [r, g, b] = hexToRgb(hex);
  const t = percent < 0 ? 0 : 255;
  const p = Math.abs(percent) / 100;
  const mix = (c: number) => Math.round(c + (t - c) * p);
  return `#${[mix(r), mix(g), mix(b)]
    .map((c) => c.toString(16).padStart(2, '0'))
    .join('')}`;
}

/** مولد اعداد قطعی برای بافت‌ها تا در هر رندر تغییر نکند */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FLOOR_PATTERN: Record<FloorMaterialId, PatternKind> = {
  wood: 'wood',
  parquet: 'parquet',
  tile: 'tile',
  carpet: 'carpet',
  marble: 'marble',
  stone: 'stone',
};
const WALL_PATTERN: Record<WallMaterialId, PatternKind> = {
  plain: 'plain',
  brick: 'brick',
  panel: 'panel',
  tile: 'bathTile',
  wallpaperDamask: 'damask',
  wallpaperFloral: 'wallpaperFloral',
  wallpaperGeo: 'wallpaperGeo',
  stone: 'stone',
};

export function floorPattern(material: FloorMaterialId): PatternKind {
  return FLOOR_PATTERN[material];
}
export function wallPattern(material: WallMaterialId): PatternKind {
  return WALL_PATTERN[material];
}

function paintWood(ctx: CanvasRenderingContext2D, base: string, size: number): void {
  const rand = seeded(11);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  const plankH = size / 6;
  for (let row = 0; row < 6; row += 1) {
    const y = row * plankH;
    ctx.fillStyle = row % 2 === 0 ? shadeHex(base, 6) : shadeHex(base, -7);
    ctx.fillRect(0, y, size, plankH);
    // رگه‌های چوب
    ctx.strokeStyle = shadeHex(base, -22);
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < 7; i += 1) {
      const gy = y + 5 + rand() * (plankH - 10);
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(size * 0.3, gy + rand() * 4 - 2, size * 0.7, gy + rand() * 4 - 2, size, gy);
      ctx.lineWidth = 1 + rand() * 1.4;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // درز تخته‌ها و بندکشی طولی
    ctx.fillStyle = shadeHex(base, -38);
    ctx.fillRect(0, y, size, 3);
    const joint = (row % 2 === 0 ? 0.33 : 0.66) * size;
    ctx.fillRect(joint, y, 3, plankH);
  }
}

function paintParquet(ctx: CanvasRenderingContext2D, base: string, size: number): void {
  const rand = seeded(23);
  ctx.fillStyle = shadeHex(base, -30);
  ctx.fillRect(0, 0, size, size);
  const cell = size / 4;
  for (let ix = 0; ix < 4; ix += 1) {
    for (let iy = 0; iy < 4; iy += 1) {
      const horizontal = (ix + iy) % 2 === 0;
      ctx.save();
      ctx.beginPath();
      ctx.rect(ix * cell + 2, iy * cell + 2, cell - 4, cell - 4);
      ctx.clip();
      ctx.fillStyle = shadeHex(base, horizontal ? 7 : -8);
      ctx.fillRect(ix * cell, iy * cell, cell, cell);
      ctx.strokeStyle = shadeHex(base, -24);
      ctx.globalAlpha = 0.4;
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath();
        if (horizontal) {
          const gy = iy * cell + 6 + rand() * (cell - 12);
          ctx.moveTo(ix * cell, gy);
          ctx.lineTo(ix * cell + cell, gy + rand() * 4 - 2);
        } else {
          const gx = ix * cell + 6 + rand() * (cell - 12);
          ctx.moveTo(gx, iy * cell);
          ctx.lineTo(gx + rand() * 4 - 2, iy * cell + cell);
        }
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }
  }
}

function paintTiles(
  ctx: CanvasRenderingContext2D,
  base: string,
  size: number,
  cells: number,
  grout: string,
): void {
  ctx.fillStyle = grout;
  ctx.fillRect(0, 0, size, size);
  const cell = size / cells;
  for (let ix = 0; ix < cells; ix += 1) {
    for (let iy = 0; iy < cells; iy += 1) {
      ctx.fillStyle = shadeHex(base, (ix + iy) % 2 === 0 ? 4 : -4);
      ctx.fillRect(ix * cell + 3, iy * cell + 3, cell - 6, cell - 6);
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(ix * cell + 3, iy * cell + 3, cell - 6, 5);
    }
  }
}

function paintBrick(ctx: CanvasRenderingContext2D, base: string, size: number): void {
  ctx.fillStyle = shadeHex(base, 42);
  ctx.fillRect(0, 0, size, size);
  const bh = size / 8;
  const bw = size / 3;
  for (let row = 0; row < 8; row += 1) {
    const offset = row % 2 === 0 ? 0 : -bw / 2;
    for (let col = -1; col < 4; col += 1) {
      ctx.fillStyle = shadeHex(base, (row + col) % 3 === 0 ? -6 : 5);
      ctx.fillRect(offset + col * bw + 3, row * bh + 3, bw - 6, bh - 6);
    }
  }
}

function paintPanel(ctx: CanvasRenderingContext2D, base: string, size: number): void {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  const slat = size / 8;
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? shadeHex(base, 6) : shadeHex(base, -7);
    ctx.fillRect(i * slat, 0, slat, size);
    ctx.fillStyle = shadeHex(base, -34);
    ctx.fillRect(i * slat, 0, 3, size);
    ctx.fillStyle = 'rgba(255,255,255,0.20)';
    ctx.fillRect(i * slat + 3, 0, 2, size);
  }
}

function paintMarble(ctx: CanvasRenderingContext2D, base: string, size: number): void {
  const rand = seeded(41);
  const light = shadeHex(base, 45);
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, size, size);
  for (let v = 0; v < 9; v += 1) {
    ctx.strokeStyle = v % 3 === 0 ? '#b39a6b' : shadeHex(base, -18);
    ctx.globalAlpha = 0.22 + rand() * 0.3;
    ctx.lineWidth = 0.8 + rand() * 2.4;
    ctx.beginPath();
    let x = rand() * size;
    let y = 0;
    ctx.moveTo(x, y);
    while (y < size) {
      y += size / 6;
      x += (rand() - 0.5) * size * 0.35;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function paintCarpet(ctx: CanvasRenderingContext2D, base: string, size: number): void {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  const motif = shadeHex(base, 32);
  const accent = shadeHex(base, -25);
  ctx.strokeStyle = motif;
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, size - 36, size - 36);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 42, size - 84, size - 84);
  // لوزی‌های سنتی
  const step = size / 4;
  for (let ix = 0; ix < 4; ix += 1) {
    for (let iy = 0; iy < 4; iy += 1) {
      const cx = ix * step + step / 2;
      const cy = iy * step + step / 2;
      const r = step * 0.3;
      ctx.fillStyle = motif;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r, cy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.36, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function paintPlain(ctx: CanvasRenderingContext2D, base: string, size: number): void {
  const rand = seeded(7);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  ctx.globalAlpha = 0.05;
  for (let i = 0; i < 900; i += 1) {
    ctx.fillStyle = rand() > 0.5 ? '#000000' : '#ffffff';
    ctx.fillRect(rand() * size, rand() * size, 2, 2);
  }
  ctx.globalAlpha = 1;
}

/** کاغذدیواری داماسک: لوزی‌های تکرارشونده با نقطه مرکزی (نقش سنتی) */
function paintDamask(ctx: CanvasRenderingContext2D, base: string, size: number): void {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  const motif = shadeHex(base, -18);
  const accent = shadeHex(base, 20);
  const step = size / 4;
  for (let ix = -1; ix < 5; ix += 1) {
    for (let iy = -1; iy < 5; iy += 1) {
      const cx = ix * step + (iy % 2 === 0 ? 0 : step / 2);
      const cy = iy * step;
      const r = step * 0.34;
      ctx.strokeStyle = motif;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r * 0.72, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r * 0.72, cy);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = motif;
      ctx.beginPath();
      ctx.arc(cx + step / 2, cy + step / 2, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** کاغذدیواری گلدار: گل‌های پنج‌پر ساده با برگ */
function paintFloral(ctx: CanvasRenderingContext2D, base: string, size: number): void {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  const petal = shadeHex(base, -16);
  const leaf = shadeHex(base, -26);
  const step = size / 3;
  const drawFlower = (cx: number, cy: number, r: number, offset: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(offset);
    for (let p = 0; p < 5; p += 1) {
      ctx.save();
      ctx.rotate((p * Math.PI * 2) / 5);
      ctx.fillStyle = petal;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.62, r * 0.34, r * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = shadeHex(base, 26);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = leaf;
    ctx.beginPath();
    ctx.ellipse(r * 0.85, r * 0.55, r * 0.42, r * 0.18, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  for (let ix = 0; ix < 3; ix += 1) {
    for (let iy = 0; iy < 3; iy += 1) {
      drawFlower(ix * step + step / 2, iy * step + step / 2, step * 0.3, (ix + iy) * 0.5);
    }
  }
}

/** کاغذدیواری هندسی: لوزی‌های درهم مدرن */
function paintGeo(ctx: CanvasRenderingContext2D, base: string, size: number): void {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  const step = size / 5 / 2;
  for (let row = 0; row < 10; row += 1) {
    for (let col = 0; col < 10; col += 1) {
      const cx = col * step * 2 + (row % 2 === 0 ? 0 : step);
      const cy = row * step;
      const r = step * 0.95;
      ctx.fillStyle = (row + col) % 2 === 0 ? shadeHex(base, -13) : shadeHex(base, 7);
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r, cy);
      ctx.closePath();
      ctx.fill();
    }
  }
}

/** سنگ طبیعی/تراورتن: بلوک‌های نامنظم با بندکشی تیره */
function paintStone(ctx: CanvasRenderingContext2D, base: string, size: number): void {
  const rand = seeded(53);
  ctx.fillStyle = shadeHex(base, -30);
  ctx.fillRect(0, 0, size, size);
  let y = 0;
  while (y < size) {
    const rowH = size / 5 + rand() * 14;
    let x = -rand() * 30;
    while (x < size) {
      const w = size / 3 + rand() * size / 4;
      ctx.fillStyle = shadeHex(base, Math.round(rand() * 16 - 8));
      ctx.fillRect(x + 3, y + 3, w - 6, rowH - 6);
      ctx.fillStyle = 'rgba(255,255,255,0.13)';
      ctx.fillRect(x + 3, y + 3, w - 6, 4);
      x += w;
    }
    y += rowH;
  }
}

/**
 * ساخت بافت رویه‌ای روی Canvas؛ بدون نیاز به هیچ فایل تصویری خارجی.
 * فراخوانی‌کننده مسئول dispose کردن بافت است.
 */
export function createPatternTexture(kind: PatternKind, base: string): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context در دسترس نیست');

  switch (kind) {
    case 'wood':
      paintWood(ctx, base, size);
      break;
    case 'parquet':
      paintParquet(ctx, base, size);
      break;
    case 'tile':
      paintTiles(ctx, base, size, 4, shadeHex(base, -28));
      break;
    case 'bathTile':
      paintTiles(ctx, base, size, 6, '#eef3f1');
      break;
    case 'brick':
      paintBrick(ctx, base, size);
      break;
    case 'panel':
      paintPanel(ctx, base, size);
      break;
    case 'marble':
      paintMarble(ctx, base, size);
      break;
    case 'carpet':
      paintCarpet(ctx, base, size);
      break;
    case 'damask':
      paintDamask(ctx, base, size);
      break;
    case 'wallpaperFloral':
      paintFloral(ctx, base, size);
      break;
    case 'wallpaperGeo':
      paintGeo(ctx, base, size);
      break;
    case 'stone':
      paintStone(ctx, base, size);
      break;
    case 'plain':
    default:
      paintPlain(ctx, base, size);
      break;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}
