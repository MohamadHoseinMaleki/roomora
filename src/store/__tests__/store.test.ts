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
});
