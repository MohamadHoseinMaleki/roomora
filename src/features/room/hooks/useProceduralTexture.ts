import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { FloorMaterialType, WallMaterialType } from '../../../types/room';

export type SurfaceMaterialKind = FloorMaterialType | WallMaterialType;


/** Deterministic pseudo-random generator so a texture is stable per kind/colour. */
function seededRandom(seedStart: number) {
  let seed = seedStart >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

/**
 * Builds a small procedural canvas texture for a floor/wall surface kind.
 * No external assets are fetched. The caller controls repeat via the
 * returned texture and must dispose it (the hook below does).
 */
export function createProceduralTexture(
  kind: SurfaceMaterialKind,
  color: string,
): THREE.Texture | null {
  if (typeof document === 'undefined') return null;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const rand = seededRandom(kind.length * 977 + size);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);

  if (kind === 'wood') {
    const rows = 6;
    for (let i = 0; i < rows; i++) {
      const y = (size / rows) * i;
      ctx.fillStyle = `rgba(0,0,0,${0.05 + (i % 3) * 0.03})`;
      ctx.fillRect(0, y, size, 2);
      const offset = ((i % 2) * size) / 3;
      ctx.fillRect(offset, y, 2, size / rows);
      ctx.fillRect((offset + size / 2) % size, y, 2, size / rows);
      // subtle grain streaks
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 5; g++) {
        const gy = y + rand() * (size / rows);
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(size, gy + (rand() - 0.5) * 6);
        ctx.stroke();
      }
    }
  } else if (kind === 'tile') {
    const cells = 4;
    for (let cx = 0; cx < cells; cx++) {
      for (let cy = 0; cy < cells; cy++) {
        if ((cx + cy) % 2 === 0) {
          ctx.fillStyle = 'rgba(255,255,255,0.06)';
          ctx.fillRect((size / cells) * cx, (size / cells) * cy, size / cells, size / cells);
        }
      }
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3;
    for (let i = 0; i <= cells; i++) {
      ctx.beginPath(); ctx.moveTo((size / cells) * i, 0); ctx.lineTo((size / cells) * i, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, (size / cells) * i); ctx.lineTo(size, (size / cells) * i); ctx.stroke();
    }
  } else if (kind === 'carpet') {
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let i = 0; i < 2500; i++) {
      ctx.fillRect(rand() * size, rand() * size, 2, 2);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.05)';
    for (let i = 0; i < 1200; i++) {
      ctx.fillRect(rand() * size, rand() * size, 2, 2);
    }
  } else if (kind === 'stone') {
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `rgba(0,0,0,${rand() * 0.06})`;
      ctx.beginPath();
      ctx.ellipse(rand() * size, rand() * size, 20 + rand() * 50, 15 + rand() * 30, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      ctx.ellipse(rand() * size, rand() * size, 12 + rand() * 30, 8 + rand() * 18, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'plaster') {
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = `rgba(0,0,0,${0.02 + rand() * 0.04})`;
      ctx.beginPath();
      ctx.ellipse(rand() * size, rand() * size, 24 + rand() * 70, 16 + rand() * 44, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i < 900; i++) ctx.fillRect(rand() * size, rand() * size, 2, 2);
  } else if (kind === 'woodPanel') {
    const planks = 6;
    for (let i = 0; i < planks; i++) {
      const x = (size / planks) * i;
      ctx.fillStyle = `rgba(0,0,0,${0.04 + (i % 3) * 0.025})`;
      ctx.fillRect(x, 0, 2, size);
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      for (let g = 0; g < 6; g++) {
        const gx = x + rand() * (size / planks);
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx + (rand() - 0.5) * 6, size);
        ctx.stroke();
      }
    }
  } else {
    // painted: very subtle noise so large walls do not look flat-banded
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    for (let i = 0; i < 900; i++) ctx.fillRect(rand() * size, rand() * size, 2, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.025)';
    for (let i = 0; i < 500; i++) ctx.fillRect(rand() * size, rand() * size, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** React hook: creates the texture once per kind/colour and disposes it on change/unmount. */
export function useProceduralTexture(
  kind: SurfaceMaterialKind,
  color: string,
): THREE.Texture | null {
  const texture = useMemo(() => createProceduralTexture(kind, color), [kind, color]);
  useEffect(() => () => texture?.dispose(), [texture]);
  return texture;
}
