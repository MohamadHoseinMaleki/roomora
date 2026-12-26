import * as THREE from 'three';
import type { CurtainMaterial, FloorMaterial, WallMaterial } from '@/store/types';

/** Shift a hex color lightness by amount (-1..1). Returns a hex string. */
export function shade(hex: string, amt: number): string {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, amt);
  return `#${c.getHexString()}`;
}

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function toTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Deterministic pseudo-random for stable patterns. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function speckle(ctx: CanvasRenderingContext2D, size: number, color: string, alpha: number, count: number, rnd: () => number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    ctx.fillRect(rnd() * size, rnd() * size, 1 + rnd() * 2, 1 + rnd() * 2);
  }
  ctx.restore();
}

export function makeWallTexture(material: WallMaterial, color: string): THREE.CanvasTexture {
  const S = 256;
  const [canvas, ctx] = makeCanvas(S);
  const rnd = seeded(42);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, S, S);

  switch (material) {
    case 'paint': {
      speckle(ctx, S, shade(color, -0.08), 0.12, 900, rnd);
      speckle(ctx, S, shade(color, 0.08), 0.1, 700, rnd);
      break;
    }
    case 'wallpaper': {
      // Elegant vertical stripes + small damask dots (classic Iranian interior)
      for (let x = 0; x < S; x += 32) {
        ctx.fillStyle = shade(color, -0.07);
        ctx.fillRect(x, 0, 14, S);
      }
      ctx.fillStyle = shade(color, 0.1);
      for (let y = 16; y < S; y += 32) {
        for (let x = 24; x < S; x += 32) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(Math.PI / 4);
          ctx.fillRect(-2.5, -2.5, 5, 5);
          ctx.restore();
        }
      }
      break;
    }
    case 'brick': {
      const bh = 32;
      const bw = 84;
      ctx.strokeStyle = shade(color, -0.35);
      ctx.lineWidth = 4;
      for (let y = 0; y < S; y += bh) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(S, y);
        ctx.stroke();
        const off = (y / bh) % 2 === 0 ? 0 : bw / 2;
        for (let x = off; x < S; x += bw) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + bh);
          ctx.stroke();
        }
      }
      speckle(ctx, S, shade(color, -0.12), 0.18, 1200, rnd);
      speckle(ctx, S, shade(color, 0.1), 0.12, 800, rnd);
      break;
    }
    case 'wood': {
      const ph = 42;
      for (let y = 0; y < S; y += ph) {
        ctx.fillStyle = shade(color, (rnd() - 0.5) * 0.08);
        ctx.fillRect(0, y, S, ph);
        ctx.strokeStyle = shade(color, -0.22);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(S, y);
        ctx.stroke();
        ctx.strokeStyle = shade(color, -0.12);
        ctx.lineWidth = 1;
        for (let g = 0; g < 5; g++) {
          const gy = y + 6 + rnd() * (ph - 12);
          ctx.beginPath();
          ctx.moveTo(0, gy);
          for (let x = 0; x <= S; x += 32) ctx.lineTo(x, gy + Math.sin(x * 0.05 + g) * 1.6);
          ctx.stroke();
        }
      }
      break;
    }
    case 'tile': {
      const ts = 64;
      ctx.strokeStyle = shade(color, -0.18);
      ctx.lineWidth = 3;
      for (let i = 0; i <= S; i += ts) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, S);
        ctx.moveTo(0, i);
        ctx.lineTo(S, i);
        ctx.stroke();
      }
      // glossy diagonal highlight per tile
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      for (let y = 0; y < S; y += ts) {
        for (let x = 0; x < S; x += ts) {
          ctx.beginPath();
          ctx.moveTo(x + 6, y + ts - 6);
          ctx.lineTo(x + ts * 0.45, y + 6);
          ctx.lineTo(x + ts * 0.65, y + 6);
          ctx.lineTo(x + ts * 0.28, y + ts - 6);
          ctx.closePath();
          ctx.fill();
        }
      }
      break;
    }
    case 'concrete': {
      speckle(ctx, S, shade(color, -0.1), 0.16, 1600, rnd);
      speckle(ctx, S, shade(color, 0.07), 0.12, 1200, rnd);
      ctx.strokeStyle = 'rgba(0,0,0,0.08)';
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        const x = rnd() * S;
        ctx.moveTo(x, rnd() * S);
        ctx.lineTo(x + (rnd() - 0.5) * 60, rnd() * S);
        ctx.stroke();
      }
      break;
    }
  }
  return toTexture(canvas);
}

export function makeFloorTexture(material: FloorMaterial, color: string): THREE.CanvasTexture {
  const S = 256;
  const [canvas, ctx] = makeCanvas(S);
  const rnd = seeded(7);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, S, S);

  switch (material) {
    case 'wood':
    case 'parquet': {
      const ph = 36;
      for (let y = 0; y < S; y += ph) {
        const joints = [rnd() * 80, 120 + rnd() * 80, 220];
        ctx.fillStyle = shade(color, (rnd() - 0.5) * 0.09);
        ctx.fillRect(0, y, S, ph);
        ctx.strokeStyle = shade(color, -0.25);
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(S, y);
        ctx.stroke();
        joints.forEach((jx) => {
          ctx.beginPath();
          ctx.moveTo(jx, y);
          ctx.lineTo(jx, y + ph);
          ctx.stroke();
        });
        ctx.strokeStyle = shade(color, -0.12);
        ctx.lineWidth = 1;
        for (let g = 0; g < 4; g++) {
          const gy = y + 5 + rnd() * (ph - 10);
          ctx.beginPath();
          ctx.moveTo(0, gy);
          for (let x = 0; x <= S; x += 32) ctx.lineTo(x, gy + Math.sin(x * 0.04 + g * 2) * 1.4);
          ctx.stroke();
        }
      }
      break;
    }
    case 'tile': {
      const ts = 86;
      ctx.strokeStyle = shade(color, -0.16);
      ctx.lineWidth = 4;
      for (let i = 0; i <= S + ts; i += ts) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, S);
        ctx.moveTo(0, i);
        ctx.lineTo(S, i);
        ctx.stroke();
      }
      speckle(ctx, S, shade(color, -0.05), 0.08, 600, rnd);
      break;
    }
    case 'marble': {
      speckle(ctx, S, '#ffffff', 0.06, 800, rnd);
      ctx.strokeStyle = shade(color, -0.22);
      for (let v = 0; v < 9; v++) {
        ctx.lineWidth = 0.8 + rnd() * 1.6;
        ctx.globalAlpha = 0.35 + rnd() * 0.4;
        ctx.beginPath();
        let x = rnd() * S;
        let y = 0;
        ctx.moveTo(x, y);
        while (y < S) {
          y += 18 + rnd() * 22;
          x += (rnd() - 0.5) * 46;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      break;
    }
    case 'stone': {
      const ts = 86;
      ctx.strokeStyle = shade(color, -0.2);
      ctx.lineWidth = 5;
      for (let i = 0; i <= S + ts; i += ts) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, S);
        ctx.moveTo(0, i);
        ctx.lineTo(S, i);
        ctx.stroke();
      }
      speckle(ctx, S, shade(color, -0.14), 0.2, 2200, rnd);
      speckle(ctx, S, shade(color, 0.12), 0.14, 1500, rnd);
      break;
    }
    case 'carpet': {
      speckle(ctx, S, shade(color, -0.14), 0.25, 5200, rnd);
      speckle(ctx, S, shade(color, 0.12), 0.2, 3200, rnd);
      break;
    }
  }
  return toTexture(canvas);
}

export function makeCurtainTexture(material: CurtainMaterial, color: string): THREE.CanvasTexture {
  const S = 128;
  const [canvas, ctx] = makeCanvas(S);
  const rnd = seeded(3);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, S, S);
  if (material === 'velvet') {
    speckle(ctx, S, shade(color, 0.1), 0.18, 2600, rnd);
    speckle(ctx, S, shade(color, -0.12), 0.16, 2000, rnd);
  } else if (material === 'silk') {
    const grad = ctx.createLinearGradient(0, 0, S, S);
    grad.addColorStop(0, 'rgba(255,255,255,0.22)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.12)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, S);
  } else {
    // cotton / linen woven look
    ctx.globalAlpha = 0.08;
    ctx.strokeStyle = shade(color, -0.2);
    for (let i = 0; i < S; i += 3) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, S);
      ctx.moveTo(0, i);
      ctx.lineTo(S, i);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  return toTexture(canvas);
}
