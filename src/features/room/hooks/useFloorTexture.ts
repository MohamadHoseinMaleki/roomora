import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { FloorMaterialType } from '../../../types/room';

/**
 * Procedural canvas texture per floor material — no external assets needed,
 * regenerated only when material type / colour changes, disposed on cleanup.
 */
export function useFloorTexture(material: FloorMaterialType, color: string): THREE.Texture | null {
  const texture = useMemo(() => {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = color;
    ctx.fillRect(0, 0, size, size);

    if (material === 'wood') {
      const rows = 6;
      for (let i = 0; i < rows; i++) {
        const y = (size / rows) * i;
        ctx.fillStyle = `rgba(0,0,0,${0.05 + (i % 3) * 0.03})`;
        ctx.fillRect(0, y, size, 2);
        const offset = (i % 2) * (size / 3);
        ctx.fillRect(offset, y, 2, size / rows);
        ctx.fillRect((offset + size / 2) % size, y, 2, size / rows);
      }
    } else if (material === 'tile') {
      const cells = 4;
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 3;
      for (let i = 0; i <= cells; i++) {
        ctx.beginPath(); ctx.moveTo((size / cells) * i, 0); ctx.lineTo((size / cells) * i, size); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, (size / cells) * i); ctx.lineTo(size, (size / cells) * i); ctx.stroke();
      }
    } else if (material === 'carpet') {
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      for (let i = 0; i < 2500; i++) {
        ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
      }
    } else {
      // stone: soft blotches
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.06})`;
        ctx.beginPath();
        ctx.ellipse(Math.random() * size, Math.random() * size, 20 + Math.random() * 50, 15 + Math.random() * 30, Math.random(), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [material, color]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return texture;
}
