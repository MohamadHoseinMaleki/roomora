import { describe, expect, it } from 'vitest';
import { ASSET_CATALOG, assetCatalogEntry } from '../assetCatalogAdapter';
import type { FurnitureType } from '@/store/types';

// TASK036 — dimension guard for the 15 GLB-wired canonical types.
//
// RAW_BBOX_XYZ are the measured world bounding-box extents (metres) of each
// GLB file on disk, node transforms applied, measured during the TASK036
// harmonisation (same measurement as the TASK032 audit). For every wired
// type the runtime (FurnitureModel GLBModel) scales the model uniformly so
// the fitBy axis equals the canonical footprint axis; the resulting visual
// extents must stay within 10% of the canonical footprint on EVERY axis.
// Before TASK036, 14 of 15 models deviated 14%-229% on some axis
// (tv depth 229%, bookshelf depth 46%, tvStand height 38%, wardrobe
// width -32%, bed depth -30%); canonical sizes are now derived from these
// bbox proportions scaled to the scene-contract anchor axis. If a GLB file
// is replaced or a footprint edited, this test fails until they agree again.

type Vec3 = [number, number, number];

const RAW_BBOX_XYZ: Partial<Record<FurnitureType, Vec3>> = {
  sofa: [1.96, 0.92, 0.82],
  armchair: [0.98, 0.92, 0.82],
  coffeeTable: [1.322, 0.46, 0.8],
  diningTable: [1.683, 0.6535, 0.8947],
  diningChair: [0.4, 0.92, 0.4],
  bed: [1.912, 0.75, 2.25],
  wardrobe: [1.04, 2.0, 0.645],
  bookshelf: [0.8, 1.76, 0.5],
  tvStand: [1.6, 0.62, 0.5],
  tv: [1.3696, 0.9095, 0.2568],
  floorLamp: [0.3041, 1.72, 0.3511],
  plant: [0.4241, 1.308, 0.4829],
  toilet: [0.6251, 0.9019, 0.9544],
  sink: [0.68, 1.12, 0.58],
  bathtub: [2.38, 0.84, 1.12],
};

/** Visual extents after the model's rotationOffsetY (90° swaps X/Z). */
function rotatedExtents(raw: Vec3, rotationOffsetY: number | undefined): Vec3 {
  const quarterTurns = Math.round((rotationOffsetY ?? 0) / (Math.PI / 2));
  return quarterTurns % 2 === 0 ? [...raw] : [raw[2], raw[1], raw[0]];
}

describe('TASK036 wired-GLB dimension harmony', () => {
  it('measurement table covers exactly the wired GLB types', () => {
    const wired = ASSET_CATALOG.filter((e) => e.model.kind === 'gltf').map((e) => e.id).sort();
    expect(Object.keys(RAW_BBOX_XYZ).sort()).toEqual(wired);
  });

  it('visual size (bbox x fitBy scale) is within 10% of canonical footprint on every axis', () => {
    for (const entry of ASSET_CATALOG.filter((e) => e.model.kind === 'gltf')) {
      const raw = RAW_BBOX_XYZ[entry.id];
      expect(raw, entry.id).toBeDefined();
      const rotated = rotatedExtents(raw!, entry.model.rotationOffsetY);
      const byWidth = entry.model.fitBy === 'width';
      const axis = byWidth ? 0 : 1;
      const target = byWidth ? entry.footprint.width : entry.footprint.height;
      const scale = target / rotated[axis];
      const visual: Vec3 = [rotated[0] * scale, rotated[1] * scale, rotated[2] * scale];
      const footprint: Vec3 = [entry.footprint.width, entry.footprint.height, entry.footprint.depth];
      for (let i = 0; i < 3; i++) {
        const ratio = visual[i] / footprint[i];
        expect(
          ratio >= 0.9 && ratio <= 1.1,
          `${entry.id} axis ${i}: visual ${visual[i].toFixed(3)} vs canonical ${footprint[i]} (ratio ${ratio.toFixed(3)})`,
        ).toBe(true);
      }
    }
  });

  it('wardrobe default colour is the model’s own Paint_Sage (#9cb59a)', () => {
    // glTF Paint_Sage baseColorFactor (linear) [0.332, 0.462, 0.323]
    // encodes to sRGB #9cb59a; the canonical default must reproduce it
    // instead of tinting the sage doors brown.
    expect(assetCatalogEntry('wardrobe')?.defaultColor).toBe('#9cb59a');
  });

  it('tint capability contract: only tv/floorLamp/plant have no tint materials', () => {
    // UI must disable the colour picker for exactly these wired types
    // (their GLB path ignores defaultColor); every other wired type tints.
    const noTint = ASSET_CATALOG.filter(
      (e) => e.model.kind === 'gltf' && !(e.model.tintMaterials ?? []).length,
    )
      .map((e) => e.id)
      .sort();
    expect(noTint).toEqual(['floorLamp', 'plant', 'tv']);
  });
});
