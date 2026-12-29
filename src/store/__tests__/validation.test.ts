import { describe, expect, it } from 'vitest';
import { normalizeProject } from '../validation';
import { createDefaultProject } from '../defaults';
import { DIM_LIMITS } from '../slices/roomSlice';
import type { DesignProject } from '@/shared/contracts';

// Task 009 — validation gate tests (the single entry for untrusted projects).

describe('normalizeProject', () => {
  it('accepts a valid project without warnings', () => {
    const defaults = createDefaultProject();
    const input = { ...defaults, name: 'پروژه تست' };
    const result = normalizeProject(input, defaults);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.warnings).toEqual([]);
    expect(result.project.name).toBe('پروژه تست');
    expect(result.project.furniture).toHaveLength(defaults.furniture.length);
  });

  it('rejects fundamentally invalid input', () => {
    const defaults = createDefaultProject();
    expect(normalizeProject(null, defaults).ok).toBe(false);
    expect(normalizeProject('not a project', defaults).ok).toBe(false);
    expect(normalizeProject({ dimensions: 'nope' }, defaults).ok).toBe(false);
    expect(normalizeProject({}, defaults).ok).toBe(false);
  });

  it('salvages bad colours/materials and drops unknown furniture with warnings', () => {
    const defaults = createDefaultProject();
    const salvage = {
      ...defaults,
      name: 'نجات‌یافته',
      wall: { color: 'not-a-color', material: 'unobtainium' },
      furniture: [
        { id: 'a', type: 'sofa', position: [0, 0, 0], rotationY: 0, scale: 1 },
        { id: 'b', type: 'spaceship', position: [0, 0, 0], rotationY: 0, scale: 1 },
        { id: 'c', type: 'plant', position: 'bad', rotationY: 0, scale: 1 },
      ],
    } as unknown as DesignProject;
    const result = normalizeProject(salvage, defaults);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.warnings.length).toBeGreaterThanOrEqual(3);
    expect(result.project.wall.color).toBe(defaults.wall.color);
    expect(result.project.furniture.map((f) => f.type)).toEqual(['sofa']);
  });

  it('clamps dimensions into DIM_LIMITS and scale into range', () => {
    const defaults = createDefaultProject();
    const input = {
      ...defaults,
      dimensions: { width: 100, depth: 0.1, height: 99 },
      furniture: [{ id: 'a', type: 'sofa', position: [99, 0, 99], rotationY: 0, scale: 5, heightScale: 7 }],
    } as unknown as DesignProject;
    const result = normalizeProject(input, defaults);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.project.dimensions.width).toBe(DIM_LIMITS.width[1]);
    expect(result.project.dimensions.depth).toBe(DIM_LIMITS.depth[0]);
    expect(result.project.dimensions.height).toBe(DIM_LIMITS.height[1]);
    const sofa = result.project.furniture[0];
    expect(sofa.scale).toBeLessThanOrEqual(1.9);
    // TASK038: heightScale clamps into the same 0.5–1.9 range as scale.
    expect(sofa.heightScale).toBeLessThanOrEqual(1.9);
    expect(Math.abs(sofa.position[0])).toBeLessThanOrEqual(result.project.dimensions.width / 2);
    expect(Math.abs(sofa.position[2])).toBeLessThanOrEqual(result.project.dimensions.depth / 2);
  });

  // TASK038: a valid heightScale survives normalization (persistence
  // round-trip); an absent one stays absent (means 1 — old projects load
  // unchanged).
  it('preserves a valid heightScale and leaves an absent one absent', () => {
    const defaults = createDefaultProject();
    const input = {
      ...defaults,
      furniture: [
        { id: 'a', type: 'sofa', position: [0, 0, 0], rotationY: 0, scale: 1, heightScale: 1.4 },
        { id: 'b', type: 'plant', position: [1, 0, 1], rotationY: 0, scale: 1 },
      ],
    } as unknown as DesignProject;
    const result = normalizeProject(input, defaults);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.project.furniture[0].heightScale).toBe(1.4);
    expect(result.project.furniture[1].heightScale).toBeUndefined();
  });

  // TASK040: saved vertical placement survives loading (incl. the legacy
  // pre-TASK040 TV height 0.45 — old projects keep loading unchanged),
  // while impossible heights are pulled inside [floor, ceiling] by the
  // shared clampItemInside on the load path.
  it('preserves saved Y (incl. legacy TV 0.45) and clamps impossible heights', () => {
    const defaults = createDefaultProject();
    const roomH = defaults.dimensions.height;
    const input = {
      ...defaults,
      furniture: [
        { id: 'old-tv', type: 'tv', position: [0, 0.45, -1.95], rotationY: 0, scale: 1 },
        { id: 'raised', type: 'tv', position: [1, 0.62, -1.95], rotationY: 0, scale: 1, heightScale: 1.9 },
        { id: 'sky', type: 'floorLamp', position: [0, 99, 0], rotationY: 0, scale: 1 },
        { id: 'floor', type: 'plant', position: [0, -3, 0], rotationY: 0, scale: 1 },
      ],
    } as unknown as DesignProject;
    const result = normalizeProject(input, defaults);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const byId = Object.fromEntries(result.project.furniture.map((f) => [f.id, f]));
    expect(byId['old-tv'].position[1]).toBeCloseTo(0.45, 10);
    expect(byId['raised'].position[1]).toBeCloseTo(0.62, 10);
    expect(byId['raised'].heightScale).toBe(1.9);
    expect(byId['sky'].position[1]).toBeCloseTo(roomH - 1.6, 10);
    expect(byId['floor'].position[1]).toBe(0);
  });
});
