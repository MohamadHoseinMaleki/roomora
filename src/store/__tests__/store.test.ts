import { beforeEach, describe, expect, it } from 'vitest';
import { useRoomoraStore } from '../useRoomoraStore';
import { ROOM_PRESETS } from '@/data/presets';
import type { DesignProject } from '@/shared/contracts';

// Task 009 — Zustand store behaviour tests (public contract surface).
// The store singleton is reset before each test for isolation.

const store = useRoomoraStore;

beforeEach(() => {
  store.getState().resetProject();
});

describe('useRoomoraStore (public contract)', () => {
  it('starts from the default preset with no selection', () => {
    const s = store.getState();
    expect(s.project.furniture.length).toBeGreaterThan(0);
    expect(s.selectedId).toBeNull();
  });

  it('addFurniture appends, selects and never stacks items', () => {
    const before = store.getState().project.furniture.length;
    store.getState().addFurniture('plant');
    const s = store.getState();
    expect(s.project.furniture).toHaveLength(before + 1);
    expect(s.selectedId).not.toBeNull();
    const added = s.project.furniture.find((f) => f.id === s.selectedId);
    expect(added?.type).toBe('plant');
  });

  it('updateItem clamps positions inside the room', () => {
    store.getState().addFurniture('sofa');
    const id = store.getState().selectedId!;
    store.getState().updateItem(id, { position: [999, 0, 999] });
    const s = store.getState();
    const item = s.project.furniture.find((f) => f.id === id)!;
    expect(Math.abs(item.position[0])).toBeLessThanOrEqual(s.project.dimensions.width / 2);
    expect(Math.abs(item.position[2])).toBeLessThanOrEqual(s.project.dimensions.depth / 2);
  });

  it('shrinking dimensions pulls furniture back inside', () => {
    store.getState().setDimensions({ width: 2.5, depth: 2.5 });
    const s = store.getState();
    for (const item of s.project.furniture) {
      expect(Math.abs(item.position[0])).toBeLessThanOrEqual(1.25);
      expect(Math.abs(item.position[2])).toBeLessThanOrEqual(1.25);
    }
  });

  it('removeItem clears the selection of the removed item', () => {
    store.getState().addFurniture('pouf');
    const id = store.getState().selectedId!;
    store.getState().removeItem(id);
    expect(store.getState().selectedId).toBeNull();
    expect(store.getState().project.furniture.some((f) => f.id === id)).toBe(false);
  });

  // TASK037 (C) — duplicate placement is shared store logic (Inspector +
  // 3D toolbar): open-space keeps the classic (+0.35, +0.35) offset, and
  // at a room corner the copy must land on a DISTINCT clamped cell
  // instead of stacking exactly on the source.
  it('duplicateItem offsets the copy diagonally in open space', () => {
    store.getState().addFurniture('armchair');
    const id = store.getState().selectedId!;
    store.getState().updateItem(id, { position: [0, 0, 0] });
    store.getState().duplicateItem(id);
    const s = store.getState();
    const copy = s.project.furniture.find((f) => f.id === s.selectedId)!;
    expect(copy.id).not.toBe(id);
    expect(copy.position[0]).toBeCloseTo(0.35, 5);
    expect(copy.position[2]).toBeCloseTo(0.35, 5);
  });

  it('duplicateItem at a room corner lands on a distinct inside cell', () => {
    store.getState().addFurniture('sofa');
    const id = store.getState().selectedId!;
    store.getState().updateItem(id, { position: [999, 0, 999] });
    const srcPos = [...store.getState().project.furniture.find((f) => f.id === id)!.position];
    store.getState().duplicateItem(id);
    const s = store.getState();
    const copy = s.project.furniture.find((f) => f.id === s.selectedId)!;
    expect(copy.id).not.toBe(id);
    expect(
      Math.abs(copy.position[0] - srcPos[0]) > 0.01 || Math.abs(copy.position[2] - srcPos[2]) > 0.01,
    ).toBe(true);
    expect(Math.abs(copy.position[0])).toBeLessThanOrEqual(s.project.dimensions.width / 2);
    expect(Math.abs(copy.position[2])).toBeLessThanOrEqual(s.project.dimensions.depth / 2);
  });

  it('duplicateItem at a rotated corner also lands distinctly', () => {
    store.getState().addFurniture('sofa');
    const id = store.getState().selectedId!;
    store.getState().updateItem(id, { position: [999, 0, 999], rotationY: Math.PI / 4 });
    const srcPos = [...store.getState().project.furniture.find((f) => f.id === id)!.position];
    store.getState().duplicateItem(id);
    const s = store.getState();
    const copy = s.project.furniture.find((f) => f.id === s.selectedId)!;
    expect(
      Math.abs(copy.position[0] - srcPos[0]) > 0.01 || Math.abs(copy.position[2] - srcPos[2]) > 0.01,
    ).toBe(true);
    expect(Math.abs(copy.position[0])).toBeLessThanOrEqual(s.project.dimensions.width / 2);
    expect(Math.abs(copy.position[2])).toBeLessThanOrEqual(s.project.dimensions.depth / 2);
  });

  it('loadProject survives garbage input with a valid fallback project', () => {
    store.getState().loadProject(null as unknown as DesignProject);
    const s = store.getState();
    expect(s.project).toBeTruthy();
    expect(Array.isArray(s.project.furniture)).toBe(true);
    expect(s.selectedId).toBeNull();
  });

  it('applyPreset(bathroom) enables the bathroom zone', () => {
    const bathroom = ROOM_PRESETS.find((p) => p.kind === 'bathroom')!;
    store.getState().applyPreset(bathroom);
    const s = store.getState();
    expect(s.project.kind).toBe('bathroom');
    expect(s.project.bathroom.enabled).toBe(true);
  });

  // TASK038 — independent height multiplier: stored verbatim inside the
  // logical range, clamped outside it, independent of uniform scale, and
  // carried over by duplication.
  it('updateItem stores heightScale independently of scale and clamps it', () => {
    store.getState().addFurniture('armchair');
    const id = store.getState().selectedId!;
    store.getState().updateItem(id, { heightScale: 1.4 });
    let item = store.getState().project.furniture.find((f) => f.id === id)!;
    expect(item.heightScale).toBe(1.4);
    expect(item.scale).toBe(1);
    store.getState().updateItem(id, { heightScale: 99 });
    item = store.getState().project.furniture.find((f) => f.id === id)!;
    expect(item.heightScale).toBe(1.9);
    store.getState().updateItem(id, { heightScale: 0.01 });
    item = store.getState().project.furniture.find((f) => f.id === id)!;
    expect(item.heightScale).toBe(0.5);
  });

  it('duplicateItem preserves the source heightScale', () => {
    store.getState().addFurniture('sofa');
    const id = store.getState().selectedId!;
    store.getState().updateItem(id, { heightScale: 1.5 });
    store.getState().duplicateItem(id);
    const s = store.getState();
    const copy = s.project.furniture.find((f) => f.id === s.selectedId)!;
    expect(copy.id).not.toBe(id);
    expect(copy.heightScale).toBe(1.5);
  });
});
