import type { AssetCatalogEntry } from '@/shared/contracts';
import { FURNITURE_LIST, type FurnitureDef } from './furniture';

// ---------------------------------------------------------------------------
// Asset catalog adapter (Task 009).
// Maps the internal furniture catalogue (FurnitureDef, tuple sizes) onto
// the shared AssetCatalogEntry contract consumed by UI + 3D engine.
// To ship a GLB asset later: give its FurnitureDef a model source here —
// e.g. modelOverride={{ kind:'gltf', url:'/models/sofa.glb', license:'CC0' }}
// in the map below. No UI/store changes are needed (INTEGRATION-PLAN §5).
// ---------------------------------------------------------------------------

// Task 016 (S2): GLB overrides harvested from the Task 012 asset branch
// (feature/yousef/task-012-assets @ d4869a5). The source catalog JSON
// (public/catalog/roomora-assets.json) is copied VERBATIM and stays the
// provenance record; these overrides translate it onto canonical types.
// Axis caution: source sizeMeters are [width, depth, height]; our
// footprint comes from the canonical FurnitureDef by axis name, and the
// GLB is fit at runtime by measured bbox (fitBy). Orientation offsets
// come from the source catalog's rotationOffsetY (bed 90° kept; the tv
// 180° was removed in TASK040 after visual verification).
// TASK036: canonical sizes in furniture.ts for the 15 wired types are
// harmonised from the measured GLB bounding boxes (see
// __tests__/assetDimensions.test.ts): footprint = bbox proportions
// scaled to the scene-contract anchor axis (fitBy target). Bed anchor
// height 0.55 -> 0.70 m (headboard-included object height); tv anchor
// switched height -> width 1.2 m (screen width). Wardrobe default
// colour is the model's own Paint_Sage (#9cb59a).
// NOT registered (no canonical type / kept procedural): desk, shower,
// table-lamp, round-table, side-table, bathroom-cabinet, mirror-wall,
// bench, books, pillow, coat-rack (library), and canonical pouf,
// nightstand, rug (patterned), chandelier, mirror stay procedural.
const KENNEY = '/models/kenney-furniture';
const CC0 = 'CC0-1.0 — Kenney Furniture Kit (https://kenney.nl/assets/furniture-kit)';

const MODEL_OVERRIDES: Partial<Record<FurnitureDef['type'], AssetCatalogEntry['model']>> = {
  sofa: { kind: 'gltf', url: `${KENNEY}/sofa.glb`, license: CC0, fitBy: 'height', tintMaterials: ['carpet'] },
  armchair: { kind: 'gltf', url: `${KENNEY}/armchair.glb`, license: CC0, fitBy: 'height', tintMaterials: ['carpet'] },
  coffeeTable: { kind: 'gltf', url: `${KENNEY}/coffee-table.glb`, license: CC0, fitBy: 'height', tintMaterials: ['wood'] },
  diningTable: { kind: 'gltf', url: `${KENNEY}/dining-table.glb`, license: CC0, fitBy: 'height', tintMaterials: ['wood'] },
  diningChair: { kind: 'gltf', url: `${KENNEY}/chair.glb`, license: CC0, fitBy: 'height', tintMaterials: ['carpet'] },
  bed: { kind: 'gltf', url: `${KENNEY}/bed.glb`, license: CC0, fitBy: 'height', tintMaterials: ['carpet'], rotationOffsetY: Math.PI / 2 },
  wardrobe: {
    kind: 'gltf',
    url: '/models/third-party/wardrobe.glb',
    license: 'CC BY 4.0',
    licenseAttribution: '"Low Poly Wardrobe" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0',
    fitBy: 'height',
    tintMaterials: ['Paint_Sage'],
  },
  bookshelf: { kind: 'gltf', url: `${KENNEY}/bookshelf.glb`, license: CC0, fitBy: 'height', tintMaterials: ['wood'] },
  tvStand: { kind: 'gltf', url: `${KENNEY}/tv-stand.glb`, license: CC0, fitBy: 'width', tintMaterials: ['wood'] },
  // TASK040: no rotationOffsetY — the source catalog's 180° offset made
  // the screen face the wall under the canonical +Z-forward convention
  // (verified visually in the living preset: screen toward the sofa).
  tv: { kind: 'gltf', url: `${KENNEY}/tv-modern.glb`, license: CC0, fitBy: 'width', tintMaterials: [] },
  floorLamp: { kind: 'gltf', url: `${KENNEY}/floor-lamp.glb`, license: CC0, fitBy: 'height', tintMaterials: [] },
  plant: { kind: 'gltf', url: `${KENNEY}/plant.glb`, license: CC0, fitBy: 'height', tintMaterials: [] },
  toilet: { kind: 'gltf', url: `${KENNEY}/toilet.glb`, license: CC0, fitBy: 'height', tintMaterials: ['carpetWhite'] },
  sink: { kind: 'gltf', url: `${KENNEY}/sink.glb`, license: CC0, fitBy: 'height', tintMaterials: ['carpetWhite'] },
  bathtub: { kind: 'gltf', url: `${KENNEY}/bathtub.glb`, license: CC0, fitBy: 'width', tintMaterials: ['carpetWhite'] },
};

export function toAssetCatalogEntry(def: FurnitureDef): AssetCatalogEntry {
  return {
    id: def.type,
    label: def.label,
    category: def.category,
    // FurnitureDef.size is [width(X), height(Y), depth(Z)] — map by axis.
    footprint: { width: def.size[0], height: def.size[1], depth: def.size[2] },
    defaultColor: def.color,
    baseY: def.baseY,
    bathroomOnly: def.bathroomOnly,
    model: MODEL_OVERRIDES[def.type] ?? { kind: 'procedural' },
  };
}

/** The canonical asset catalog (single list for UI grid + GLB loading). */
export const ASSET_CATALOG: AssetCatalogEntry[] = FURNITURE_LIST.map(toAssetCatalogEntry);

export function assetCatalogEntry(id: FurnitureDef['type']): AssetCatalogEntry | undefined {
  return ASSET_CATALOG.find((e) => e.id === id);
}
