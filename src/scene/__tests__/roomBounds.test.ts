// TASK034 — itemPositionRange contract: the declared slider range must
// be exactly the range the store clamp enforces (clampXZInsideRoom in
// the furniture slice), so Inspector/moh sliders bound to it can never
// enter the old dead zone beyond the item's real footprint bound.
import { describe, expect, it } from 'vitest';
import { itemPositionRange } from '../roomBounds';
import { clampXZInsideRoom } from '@/store/slices/furnitureSlice';
import type { RoomDimensions } from '@/store/types';

const SOFA: [number, number, number] = [2.1, 0.85, 0.95];
const ROOM: RoomDimensions = { width: 5.5, depth: 4.5, height: 2.9 };
const DEG = Math.PI / 180;

describe('itemPositionRange — declared clamp contract', () => {
  it('matches the exact footprint bound at 0° (sofa in 5.5×4.5)', () => {
    // hx = 2.1/2 + 0.02 = 1.07 → maxX = 2.75 − 1.07 = 1.68
    // hz = 0.95/2 + 0.02 = 0.495 → maxZ = 2.25 − 0.495 = 1.755
    const r = itemPositionRange(SOFA, 1, 0, ROOM);
    expect(r.maxX).toBeCloseTo(1.68, 10);
    expect(r.minX).toBeCloseTo(-1.68, 10);
    expect(r.maxZ).toBeCloseTo(1.755, 10);
    expect(r.minZ).toBeCloseTo(-1.755, 10);
  });

  it('swaps the bound extents at 90°', () => {
    // At 90° the width/depth roles swap: hx = 0.95/2 + 0.02 = 0.495 →
    // maxX = 2.75 − 0.495 = 2.255; hz = 2.1/2 + 0.02 = 1.07 →
    // maxZ = 2.25 − 1.07 = 1.18.
    const r = itemPositionRange(SOFA, 1, 90 * DEG, ROOM);
    expect(r.maxX).toBeCloseTo(2.255, 10);
    expect(r.maxZ).toBeCloseTo(1.18, 10);
  });

  it('equals the store clamp extremes for several rotations/scales', () => {
    for (const deg of [0, 30, 45, 90, 180, -90]) {
      for (const scale of [0.5, 1, 1.9]) {
        const range = itemPositionRange(SOFA, scale, deg * DEG, ROOM);
        const [cx, cz] = clampXZInsideRoom(999, -999, SOFA, scale, deg * DEG, ROOM);
        expect(cx).toBeCloseTo(range.maxX, 10);
        expect(cz).toBeCloseTo(range.minZ, 10);
      }
    }
  });

  it('collapses to the room centre when the footprint exceeds the room', () => {
    const tiny: RoomDimensions = { width: 2, depth: 2, height: 2.6 };
    const r = itemPositionRange([2, 1, 1.6], 1.9, 45 * DEG, tiny);
    expect(r.maxX).toBe(0);
    expect(r.maxZ).toBe(0);
    expect(Math.abs(r.minX)).toBe(0);
    expect(Math.abs(r.minZ)).toBe(0);
  });

  it('is strictly tighter than the old fixed ±(half − 0.3) slider range for the sofa', () => {
    const r = itemPositionRange(SOFA, 1, 0, ROOM);
    expect(r.maxX).toBeLessThan(ROOM.width / 2 - 0.3); // old Inspector max: 2.45
    expect(r.maxZ).toBeLessThan(ROOM.depth / 2 - 0.3); // old Inspector max: 1.95
  });
});
