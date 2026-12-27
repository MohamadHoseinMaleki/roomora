import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ASSET_CATALOG, assetCatalogEntry } from '../assetCatalogAdapter';

// Task 016 (S2) — guard the harvested GLB registration: every gltf entry
// must point at a real file copied from the Task 012 branch, carry a
// licence, and (for CC BY) a verbatim attribution. Provenance files
// (catalog JSON + both LICENSE texts) must be present untouched.

const PUBLIC = join(process.cwd(), 'public');
const EXPECTED_GLB_TYPES = [
  'sofa', 'armchair', 'coffeeTable', 'diningTable', 'diningChair', 'bed',
  'wardrobe', 'bookshelf', 'tvStand', 'tv', 'floorLamp', 'plant',
  'toilet', 'sink', 'bathtub',
];

describe('S2 asset catalog registration', () => {
  it('registers exactly the 15 canonical types that have a wired GLB', () => {
    const gltfIds = ASSET_CATALOG.filter((e) => e.model.kind === 'gltf').map((e) => e.id).sort();
    expect(gltfIds).toEqual([...EXPECTED_GLB_TYPES].sort());
  });

  it('every gltf url exists on disk under public/ and has a licence', () => {
    for (const entry of ASSET_CATALOG.filter((e) => e.model.kind === 'gltf')) {
      expect(entry.model.url, entry.id).toMatch(/^\/models\/.+\.glb$/);
      expect(existsSync(join(PUBLIC, entry.model.url!)), entry.model.url).toBe(true);
      expect(entry.model.license, entry.id).toBeTruthy();
      expect(entry.footprint.width, entry.id).toBeGreaterThan(0);
      expect(entry.footprint.height, entry.id).toBeGreaterThan(0);
    }
  });

  it('wardrobe keeps its CC BY attribution verbatim', () => {
    const wardrobe = assetCatalogEntry('wardrobe');
    expect(wardrobe?.model.license).toBe('CC BY 4.0');
    expect(wardrobe?.model.licenseAttribution).toContain('vinish.dev');
    expect(wardrobe?.model.licenseAttribution).toContain('CC BY 4.0');
  });

  it('procedural-only types stay procedural (pouf, nightstand, rug, chandelier, mirror)', () => {
    for (const id of ['pouf', 'nightstand', 'rug', 'chandelier', 'mirror'] as const) {
      expect(assetCatalogEntry(id)?.model.kind, id).toBe('procedural');
    }
  });

  it('provenance files from the source branch are present', () => {
    expect(existsSync(join(PUBLIC, 'catalog/roomora-assets.json'))).toBe(true);
    expect(existsSync(join(PUBLIC, 'models/kenney-furniture/LICENSE-CC0.txt'))).toBe(true);
    expect(existsSync(join(PUBLIC, 'models/third-party/LICENSE-VINISH-CC-BY.txt'))).toBe(true);
    const catalog = JSON.parse(readFileSync(join(PUBLIC, 'catalog/roomora-assets.json'), 'utf8'));
    expect(catalog.assets.length).toBe(27);
  });
});
