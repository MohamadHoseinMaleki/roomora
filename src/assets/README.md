# Runtime assets (Task 009 convention)

- **GLB/GLTF models** → `public/models/<set-name>/*.glb`, served at `/models/<set-name>/...`.
  Register each in `src/shared/contracts.ts` (`AssetCatalogEntry.model` =
  `{kind:'gltf', url, license}`) via `src/data/assetCatalogAdapter.ts` overrides.
  Keep the upstream licence file next to the models (e.g. Kenney CC0).
- **Procedural fallback** stays mandatory: every gltf entry must keep a
  working procedural model in `FurnitureModel` for load-failure fallback.
- **Textures** → `public/textures/`; procedural CanvasTextures remain the default.
- **Catalog JSON exports** (e.g. harvested `roomora-assets.json`) → `public/catalog/`.
  They are reference/generated artifacts; the runtime source of truth is
  `ASSET_CATALOG` in code, not the JSON snapshot.
- This `src/assets/` folder is for *bundled* imports only (Vite-processed);
  prefer `public/` for large/glb assets so URLs stay stable.
