# Roomora — Integration Plan (Task 009 preparation)

> **Updated by Task 013:** execution is now governed by
> **`docs/INTEGRATION-EXECUTION-PLAN.md`** (stage-by-stage file transfer,
> gates, rollback; canonical module ownership; DS v2 cream/turquoise).
> This document remains the Task 009 audit record.

> **Agent 01 (MHM) · TASK 009.** Status: **preparation only — no merges
> performed.** This plan is the execution order for a future integration
> phase. Findings below come from inspecting every remote branch tip on
> `github.com/MohamadHoseinMaleki/roomora` (2026-12-26).

## 0. Critical finding first

**The four stacks have NO common git ancestor.** `git merge-base main <branch>`
is empty for every other agent's branch. We do not have diverging branches of
one codebase — we have **four parallel implementations** (A/B/C/D below).
Therefore integration is **not** `git merge` of branches; it is a reviewed
**port / cherry-pick of modules and static assets** onto `main` (stack A),
stack by stack, behind the contracts frozen in `src/shared/contracts.ts`
(extended additively in Task 009 with `AssetCatalogEntry`).

## 1. Branch inventory (remote tips at inspection time)

| Stack | Branch | Tip | Base | Stack |
|---|---|---|---|---|
| **A (main, MHM)** | `main` | `d3e0c5b` | — (merged GitHub initial commit) | React 18, R3F 8, zustand 4.5 |
| A | `feature/mhm/task-001-foundation` | `17daf69` | A | ancestor of main |
| A | `feature/mhm/task-005-core-architecture` | `d55465e` | A | ancestor of main |
| B | `feature/agent-1/task-01-foundation-mvp` | `1f4a212` | **own root** | React 19, R3F 9, zustand 5 |
| B | `feature/yousef/task-004-assets` | `982753a` | B (`1f4a212`) | + Kenney CC0 GLBs, catalog |
| B | `feature/yousef/task-008-assets` | `91cbe52` | B (`982753a`) | +8 assets, materials, ADR placeholder |
| C | `feature/moh/task-003-persian-ui` | `d8ef0ed` | **own root** (`21d150d`) | React 18, zustand 5, **no three** |
| C | `feature/moh/task-007-complete-workspace` | `dd88ad1` | C (`d8ef0ed`) | + workspace, inspector, modals |
| D | `feature/mostafa/task-002-3d-engine` | `5cc446c` | **own root** | React 18, R3F 8, zustand 5 |
| D | `feature/mostafa/task-006-3d-engine` | `19d947a` | D (`5cc446c`) | + interactive engine |

## 2. Per-stack review (what to harvest, what to skip)

### Stack B — agent-1 foundation + yousef assets
- **Contains:** own foundation mirroring A's scope (own `src/types.ts`, `useRoomStore`, `components/Scene/*`, panels, dragState/exportBridge libs, **local Vazirmatn woff2 fonts**); yousef adds **25 Kenney CC0 GLB models** (`public/models/kenney-furniture/` + LICENSE), texture JPGs (`public/textures/materials/`), generated catalog JSON (`public/catalog/roomora-assets.json`, schemaVersion 1), `src/data/assetCatalog.ts`, GLB error-boundary placeholder (ADR), multi-project `savedProjects[]` in store.
- **Verdict:** foundation **superseded by main** — do not merge. **Harvest:** static assets (models/textures/fonts/catalogue JSON as reference), multi-project persistence *concept*, local-font files. Their code ports only via adapters (React 19/R3F 9 APIs differ).

### Stack C — moh Persian UI workspace (003 → 007)
- **Contains:** engine-agnostic contracts (`src/contracts/roomora.ts`), rich UI kit (`src/components/ui/*`: Button, Card, Modal, Slider, Swatch, Toast…), workspace shell (`features/editor-ui`: HomePage, EditorWorkspace, panels incl. separate Curtain/Bathroom/SelectedObject, SchematicRoomPreview, `ViewportHost` slot explicitly designed for Mostafa's engine, Projects/Export modals), `@fontsource/vazirmatn`, storage key `roomora_projects_v1`.
- **Verdict:** **highest-value UI**, designed for integration. Harvest in two steps: (1) UI-kit primitives → Design System v2 (self-contained), (2) workspace shell behind a store **adapter** (Phase 4 decision gate — largest change, separate task). Do not merge wholesale.

### Stack D — mostafa 3D engine (002 → 006)
- **Contains:** dedicated engine (`features/room/*`: RoomGeometry, Walls with `WallVisibilityMode`, Ceiling, FurnitureLayer/meshes, clamp hooks, procedural textures; `features/scene/*`: RoomCanvas, Lighting, CameraRig, ExportCanvas), `roomEngineAdapter` + `useRoomEngine` (plug-in pattern for C's ViewportHost), proposed contracts (`src/types/room.ts`, `docs/SHARED-CONTRACTS.md`), storage key **`roomora-project-v1` (same key as A, different value shape!)**.
- **Verdict:** same React 18/R3F 8 majors as A — **most portable engine**. Harvest selectively behind our `Viewport` seam (wall-visibility modes, ceiling toggle, clamp hooks, export canvas) with type adapters. Do not replace the store wholesale.

## 3. Inconsistency register (canonical = stack A / mainline contracts)

| # | Area | A (main) | B (agent-1/yousef) | C (moh) | D (mostafa) | Resolution |
|---|---|---|---|---|---|---|
| R1 | Git history | root `517f6e1` | own root | own root | own root | **Port files, never blind-merge branches** |
| R2 | Framework majors | React 18 / R3F 8 / zustand 4.5 | React **19 / R3F 9** / zustand 5 | React 18 / zustand 5 | React 18 / R3F 8 / zustand 5 | Stay on A majors; B assets are static files |
| R3 | Item identity | `id` | `uid` | `instanceId` + `catalogId` | own (`roomStore`) | Canonical `FurnitureItem.id` |
| R4 | Position | `Vec3 [x,y,z]` | `[x,z]` 2D | `x`,`z` scalars | verify at port | Canonical `Vec3`; adapters add `y=baseY` |
| R5 | Rotation | radians | **degrees** | degrees 0..359 | verify | Canonical radians (`rotationY`) |
| R6 | Depth name | `depth` | `depth` (in tuple) | **`length`** | `depth` | Canonical `depth` |
| R7 | Size tuple order | `[W,H,D]` | **`[W,D,H]`** ⚠️ | n/a | n/a | Adapters map **by axis name** (see contracts note) |
| R8 | Lighting ids | morning/noon/evening/night/warm/cool | day/bright/evening/night | preset objects + Kelvin | day/sunset/night | Canonical A ids; map day→noon, bright→morning, sunset→evening |
| R9 | Material enums | wall: paint/brick/wood/tile/concrete/wallpaper | plain/brick/panel/tile | material ids (catalog) | painted/plaster/tile/woodPanel | Canonical A; mapping table at port |
| R10 | Storage | `roomora-project-v1` envelope v1 | `savedProjects[]` (no key found in grep) | `roomora_projects_v1` | **`roomora-project-v1` same key, different shape** ⚠️ | Canonical A envelope; never run two stacks on same origin storage in tests |
| R11 | Curtain | `{color, material, open 0..1}` | color only | `{colorId, style, openPercent, lengthStyle}` | — | Canonical A; C's style/length = future additive fields |
| R12 | Colliding paths | `App.tsx`, `useRoomoraStore`, `scene/*` | same names, different APIs (`useRoomStore`) | `useRoomoraStore` (different API!) | `roomStore` | Keep A paths; ports reviewed file-by-file |
| R13 | Fonts | Google Fonts CDN | local woff2 files | `@fontsource/vazirmatn` | CDN (assume A-like) | CDN stays; B local fonts = offline harvest candidate |
| R14 | TransformMode | translate/rotate/**scale** | — | schematic/scene3d modes | translate/rotate | Canonical A |
| R15 | FurnitureType sets | 20 (incl. pouf, tv, chandelier…) | incl. tvConsole, desk, chair, shower | incl. art… | subset (~10+) | Canonical A union; additions via contract process (catalog+model+icon) |

## 4. Target integration architecture

```
main (Stack A) ── base, stays React 18 / R3F 8 / zustand 4.5
  ├─ public/models/kenney-furniture/**   (harvested static GLBs + LICENSE)
  ├─ public/textures/materials/**        (harvested JPGs, opt-in)
  ├─ public/catalog/roomora-assets.json  (reference snapshot, generated)
  ├─ src/data/assetCatalogAdapter.ts     (exists — gltf overrides land here)
  ├─ src/scene/FurnitureModel.tsx        (+ GLB loader, procedural fallback)
  ├─ src/scene/*                         (+ ported D features behind Viewport)
  ├─ src/components/ui.tsx → DS v2       (C primitives ported onto tokens)
  └─ src/integration/                    (future adapters, e.g. mohAdapter)
        └─ only if/when C workspace shell is adopted (Phase 4 gate)
```

Folder decisions: **no moves** of existing mainline files. New runtime
asset homes are `public/models|textures|catalog` (convention in
`src/assets/README.md`); adapters live in `src/integration/` when created.

## 5. Asset catalog ↔ UI ↔ engine (defined in Task 009)

- Contract: `AssetCatalogEntry` + `AssetModelSource` (`src/shared/contracts.ts`).
- Concrete catalog: `src/data/furniture.ts` (`FurnitureDef`) adapted by
  `src/data/assetCatalogAdapter.ts` → `ASSET_CATALOG` (UI grid and engine
  both consume entries; axis mapping W/H/D explicit).
- Engine: `FurnitureModel` switches on entry `model.kind`
  (`procedural` today; `gltf` loader + error-boundary fallback in Phase 1,
  following yousef's ADR placeholder pattern).
- Registering a GLB = catalog override {url, license} + file under
  `public/models/` + licence file. No store/UI changes.

## 6. Execution order (future integration phase — NOT executed in Task 009)

| Phase | Port | Source branch | Gate |
|---|---|---|---|
| 0 | Contracts + tests + Design System (this task) | `feature/mhm/task-009-integration-prep` | unit suite green |
| 1 | Static assets + GLB registration + loader w/ fallback | yousef `91cbe52` (files only) | GLB loads, fallback screenshot, licence present |
| 2 | Engine enhancements (wall modes, ceiling, clamp hooks) | mostafa `19d947a` (selective) | Viewport seam intact, drag/gizmo smoke |
| 3 | UI-kit primitives → DS v2 | moh `d8ef0ed` (`components/ui`) | visual diff review, tokens parity |
| 4 | Workspace shell adoption **decision gate** | moh `dd88ad1` | coordinator approval; store adapter first |
| 5 | Multi-project persistence v2 + local fonts | agent-1 `1f4a212` (concepts/files) | migration tests from A envelope |
| 6 | Integration QA matrix | all | preset×feature smokes, PNG, storage samples from B/C/D formats |

Per-phase rules: separate branch + PR per phase; `typecheck+lint+test+build`
green; browser smoke (preset load, drag, material change, PNG export);
storage back-compat test with a sample saved by the source stack;
rollback = revert the phase PR (mainline branches on GitHub stay intact).

## 7. Verification performed in Task 009

- `npm test` — **15 unit tests pass** (validation salvage/clamps, envelope
  + legacy persistence round-trip and corruption handling, store contract
  behaviour incl. bounds-clamping invariants). See `src/store/__tests__/`.
- `npm run typecheck` ✅ · `npm run lint` ✅ (0 errors, 1 known warning in
  FurniturePanel) · `npm run build` ✅ (bundle size unchanged — Task 009
  additions are type/test/docs level, tree-shaken at runtime).
- Runtime smoke via dev server (HTTP 200; app unchanged visually).
- **No merges performed; no other agent's code was modified.**
  (`git status` clean on `feature/mhm/task-009-integration-prep`.)
