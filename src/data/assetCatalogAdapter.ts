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

const MODEL_OVERRIDES: Partial<Record<FurnitureDef['type'], AssetCatalogEntry['model']>> = {
  // Intentionally empty today: every item is procedural (FurnitureModel).
  // Harvested GLB assets register here during the integration phase.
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
