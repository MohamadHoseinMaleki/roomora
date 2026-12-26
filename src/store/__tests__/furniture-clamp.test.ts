import { describe, expect, it } from 'vitest';
import { clampXZInsideRoom, rotatedHalfExtents } from '../slices/furnitureSlice';
import type { RoomDimensions } from '../types';

// Task 014 / S1 — exact rotated-footprint bounds (single source of truth in
// furnitureSlice; the 3D viewport reuses the same helpers before committing).

const DEG = Math.PI / 180;
const ROOM: RoomDimensions = { width: 5, depth: 4, height: 3 };
// Non-square footprint so 0° vs 90° axis swaps are observable.
const SIZE: [number, number, number] = [2, 0.8, 1];

function expectXZ(actual: [number, number], expected: [number, number]) {
  expect(actual[0]).toBeCloseTo(expected[0], 6);
  expect(actual[1]).toBeCloseTo(expected[1], 6);
}

describe('rotatedHalfExtents', () => {
  it('0° keeps the footprint axes (plus the 0.02m margin)', () => {
    expectXZ(rotatedHalfExtents(SIZE, 1, 0), [1.02, 0.52]);
  });

  it('90° swaps the X/Z half-extents', () => {
    expectXZ(rotatedHalfExtents(SIZE, 1, 90 * DEG), [0.52, 1.02]);
    expectXZ(rotatedHalfExtents(SIZE, 1, -90 * DEG), [0.52, 1.02]);
  });

  it('45° grows both half-extents to the rotated AABB', () => {
    // (2·cos45° + 1·sin45°) / 2 + 0.02 = 1.0807… on both axes.
    const expected = (2 * Math.SQRT1_2 + 1 * Math.SQRT1_2) / 2 + 0.02;
    expectXZ(rotatedHalfExtents(SIZE, 1, 45 * DEG), [expected, expected]);
  });

  it('scale multiplies the footprint before rotation', () => {
    expectXZ(rotatedHalfExtents(SIZE, 1.9, 0), [1.92, 0.97]);
    expectXZ(rotatedHalfExtents(SIZE, 1.9, 90 * DEG), [0.97, 1.92]);
  });
});

describe('clampXZInsideRoom', () => {
  it('leaves an inside position untouched', () => {
    expectXZ(clampXZInsideRoom(0.5, -0.25, SIZE, 1, 45 * DEG, ROOM), [0.5, -0.25]);
  });

  it('clamps to the 0° bounds', () => {
    // hx=1.02 → maxX=2.5−1.02=1.48; hz=0.52 → maxZ=2−0.52=1.48
    expectXZ(clampXZInsideRoom(10, -10, SIZE, 1, 0, ROOM), [1.48, -1.48]);
  });

  it('clamps to the swapped 90° bounds', () => {
    // hx=0.52 → maxX=1.98; hz=1.02 → maxZ=0.98
    expectXZ(clampXZInsideRoom(10, 10, SIZE, 1, 90 * DEG, ROOM), [1.98, 0.98]);
  });

  it('clamps to the wider 45° bounds', () => {
    const h = (2 * Math.SQRT1_2 + 1 * Math.SQRT1_2) / 2 + 0.02;
    expectXZ(clampXZInsideRoom(10, 10, SIZE, 1, 45 * DEG, ROOM), [2.5 - h, 2 - h]);
  });

  it('respects scale 1.9 in a small room', () => {
    const tiny: RoomDimensions = { width: 3, depth: 3, height: 2.8 };
    expectXZ(clampXZInsideRoom(5, -5, [1, 1, 1], 1.9, 0, tiny), [0.53, -0.53]);
  });

  it('centres the item when the footprint is larger than the tiny room', () => {
    const tiny: RoomDimensions = { width: 2.5, depth: 2.5, height: 2.4 };
    expectXZ(clampXZInsideRoom(5, 5, [2, 1, 1.6], 1.9, 45 * DEG, tiny), [0, 0]);
    expectXZ(clampXZInsideRoom(-5, 5, [2, 1, 1.6], 1.9, 0, tiny), [0, 0]);
  });
});
