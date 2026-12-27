// Task 019 (S5) — mohUiAdapter round-trip tests.
// The shell view-model must convert canonical <-> shell losslessly:
// dimensions (depth<->length), furniture (id/type/position/rotationY),
// selection, lighting label, curtain percent and editor mode.
import { describe, expect, it } from 'vitest';
import type { FurnitureItem } from '@/shared/contracts';
import { createDefaultProject } from '@/store/defaults';
import {
  buildShellViewModel,
  degToRad,
  displayColor,
  editorModeFromKind,
  fromShellDimensions,
  fromShellFurnitureItem,
  getLicenseAttribution,
  kindForEditorMode,
  normalizeDeg,
  radToDeg,
  shellEditToPatch,
  shellArea,
  toShellDimensions,
  toShellFurnitureItem,
} from '../mohUiAdapter';

const sofa: FurnitureItem = {
  id: 'item-sofa-1',
  type: 'sofa',
  position: [1.25, 0, -0.5],
  rotationY: Math.PI / 3, // 60°
  scale: 1.5,
  color: '#123456',
};

const poufNoColor: FurnitureItem = {
  id: 'item-pouf-1',
  type: 'pouf',
  position: [-2, 0, 1.75],
  rotationY: -Math.PI / 2,
  scale: 1,
};

describe('mohUiAdapter — dimensions round-trip (depth <-> length)', () => {
  it('maps canonical depth to shell length and back without loss', () => {
    const dims = { width: 5.5, depth: 4.5, height: 2.9 };
    const shell = toShellDimensions(dims);
    expect(shell).toEqual({ width: 5.5, length: 4.5, height: 2.9 });
    expect(fromShellDimensions(shell)).toEqual(dims);
  });

  it('computes floor area from width × length', () => {
    expect(shellArea({ width: 5.5, length: 4.5, height: 2.9 })).toBeCloseTo(24.75);
  });
});

describe('mohUiAdapter — furniture round-trip', () => {
  it('converts canonical item to shell shape (ids, degrees, footprint)', () => {
    const shell = toShellFurnitureItem(sofa);
    expect(shell.instanceId).toBe('item-sofa-1');
    expect(shell.catalogId).toBe('sofa');
    expect(shell.label).toBe('مبل راحتی');
    expect(shell.x).toBeCloseTo(1.25);
    expect(shell.z).toBeCloseTo(-0.5);
    expect(shell.rotationDeg).toBeCloseTo(60);
    expect(shell.scale).toBe(1.5);
    expect(shell.color).toBe('#123456');
    // sofa catalog size [1.811, 0.85, 0.758] × scale 1.5 (TASK036 bbox-harmonised)
    expect(shell.footprint.width).toBeCloseTo(2.7165);
    expect(shell.footprint.depth).toBeCloseTo(1.137);
  });

  it('round-trips shell -> canonical exactly (position, rotation, scale, color)', () => {
    const back = fromShellFurnitureItem(toShellFurnitureItem(sofa));
    expect(back.id).toBe(sofa.id);
    expect(back.type).toBe(sofa.type);
    expect(back.position[0]).toBeCloseTo(sofa.position[0]);
    expect(back.position[1]).toBeCloseTo(sofa.position[1]);
    expect(back.position[2]).toBeCloseTo(sofa.position[2]);
    expect(back.rotationY).toBeCloseTo(sofa.rotationY);
    expect(back.scale).toBe(sofa.scale);
    expect(back.color).toBe(sofa.color);
  });

  it('keeps missing color missing (no fake default baked into state)', () => {
    const shell = toShellFurnitureItem(poufNoColor);
    expect(shell.color).toBeUndefined();
    expect(fromShellFurnitureItem(shell).color).toBeUndefined();
    // display falls back to the catalog color (pouf #d97706)
    expect(displayColor(shell)).toBe('#d97706');
  });

  it('normalizes rotation display to (-180, 180]', () => {
    expect(normalizeDeg(540)).toBe(180);
    expect(normalizeDeg(-270)).toBe(90);
    expect(normalizeDeg(181)).toBe(-179);
    expect(radToDeg(degToRad(37))).toBeCloseTo(37);
  });
});

describe('mohUiAdapter — shellEditToPatch', () => {
  it('X-only edit keeps Y/Z from the current item', () => {
    const patch = shellEditToPatch(sofa, { x: -1.5 });
    expect(patch.position).toEqual([-1.5, sofa.position[1], sofa.position[2]]);
    expect(patch.rotationY).toBeUndefined();
  });

  it('converts degrees/scale/color edits to canonical patch fields', () => {
    const patch = shellEditToPatch(sofa, { rotationDeg: 90, scale: 0.8, color: '#abcdef' });
    expect(patch.rotationY).toBeCloseTo(Math.PI / 2);
    expect(patch.scale).toBe(0.8);
    expect(patch.color).toBe('#abcdef');
    expect(patch.position).toBeUndefined();
  });
});

describe('mohUiAdapter — editor mode <-> room kind', () => {
  it('maps bathroom kind to bathroom mode, living/bedroom to room mode', () => {
    expect(editorModeFromKind('bathroom')).toBe('bathroom');
    expect(editorModeFromKind('living')).toBe('room');
    expect(editorModeFromKind('bedroom')).toBe('room');
  });

  it('maps back to a kind without losing living/bedroom', () => {
    expect(kindForEditorMode('bathroom', 'bedroom')).toBe('bathroom');
    expect(kindForEditorMode('room', 'bedroom')).toBe('bedroom');
    expect(kindForEditorMode('room', 'bathroom')).toBe('living');
  });
});

describe('mohUiAdapter — whole-project view-model', () => {
  it('derives area, counts, selection, lighting label and curtain percent', () => {
    const project = createDefaultProject();
    project.dimensions = { width: 5.5, depth: 4.5, height: 2.9 };
    project.lighting = 'evening';
    project.curtain = { ...project.curtain, enabled: true, open: 0.4 };
    project.furniture = [sofa, poufNoColor];

    const vm = buildShellViewModel(project, sofa.id);
    expect(vm.dimensions).toEqual({ width: 5.5, length: 4.5, height: 2.9 });
    expect(vm.area).toBeCloseTo(24.75);
    expect(vm.itemCount).toBe(2);
    expect(vm.selectedId).toBe(sofa.id);
    expect(vm.selectedItem?.catalogId).toBe('sofa');
    expect(vm.lightingPresetId).toBe('evening');
    expect(vm.lightingLabel).toBe('غروب');
    expect(vm.curtainEnabled).toBe(true);
    expect(vm.curtainOpenPercent).toBe(40);
    expect(vm.editorMode).toBe(project.kind === 'bathroom' ? 'bathroom' : 'room');
  });

  it('returns null selectedItem for missing/none selection', () => {
    const project = createDefaultProject();
    expect(buildShellViewModel(project, null).selectedItem).toBeNull();
    expect(buildShellViewModel(project, 'no-such-id').selectedItem).toBeNull();
  });
});

describe('mohUiAdapter — licence attribution', () => {
  it('exposes the verbatim CC BY 4.0 credit for the wardrobe model', () => {
    const credit = getLicenseAttribution('wardrobe');
    expect(credit).toContain('vinish.dev');
    expect(credit).toContain('CC BY 4.0');
  });

  it('returns undefined for types without an attribution requirement', () => {
    expect(getLicenseAttribution('pouf')).toBeUndefined();
  });
});

describe('JSON export/import round-trip via canonical validation', () => {
  it('serializes a project and re-imports it through normalizeProject', async () => {
    const { normalizeProject } = await import('@/store/validation');
    const { safeJsonParse } = await import('@/lib/errors');
    const project = createDefaultProject();
    project.furniture = [sofa, poufNoColor];
    project.curtain = { ...project.curtain, enabled: true, open: 0.65 };

    const exported = JSON.stringify(project, null, 2);
    const parsed = safeJsonParse<unknown>(exported);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const result = normalizeProject(parsed.value, createDefaultProject());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.project.furniture).toHaveLength(2);
    expect(result.project.furniture[0].id).toBe(sofa.id);
    expect(result.project.furniture[0].position[0]).toBeCloseTo(sofa.position[0]);
    expect(result.project.furniture[0].rotationY).toBeCloseTo(sofa.rotationY);
    expect(result.project.curtain.open).toBeCloseTo(0.65);
    expect(result.project.dimensions.width).toBeCloseTo(project.dimensions.width);
  });

  it('rejects garbage payloads at the same validation boundary', async () => {
    const { normalizeProject } = await import('@/store/validation');
    const result = normalizeProject({ not: 'a project' }, createDefaultProject());
    expect(result.ok).toBe(false);
  });
});
