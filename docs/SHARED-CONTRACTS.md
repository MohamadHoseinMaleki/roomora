# Roomora — Shared Contracts

> **Canonical source of truth in code: `src/shared/contracts.ts`**
> (base shapes: `src/store/types.ts`). If this doc and the code disagree,
> the code wins — fix the doc in the same PR.
> **Agent 01 (MHM) · Task 001.**

## 1. Import rule

New code imports shared types from `@/shared/contracts`:

```ts
import type { DesignProject, Room, Wall, FurnitureItem } from '@/shared/contracts';
```

`@/store/types` still works (it defines the base shapes + aliases).
Do not invent parallel types in feature folders.

## 2. Contract catalogue

| Contract | Kind | Defined in | Notes |
|---|---|---|---|
| `Vec3` | type `[number, number, number]` | store/types | position tuple, metres |
| `RoomDimensions` | interface `{width, depth, height}` | store/types | X / Z / Y extents (m) |
| `RoomKind` | `'living' \| 'bedroom' \| 'bathroom'` | store/types | preset + seg-control values |
| `Wall` (`WallConfig`) | `{color, material: WallMaterial}` | store/types | hex colour string |
| `Floor` (`FloorConfig`) | `{color, material: FloorMaterial}` | store/types | |
| `Curtain` (`CurtainConfig`) | `{enabled, color, material, open: 0..1}` | store/types | `open` 0=closed, 1=fully open |
| `Bathroom` (`BathroomConfig`) | `{enabled, wallColor, wallMaterial, floorColor, floorMaterial, hasToilet, hasSink, hasBathtub, hasShower, hasMirror}` | store/types | fixture toggles drive BathroomZone |
| `Lighting` (`LightingPreset`) | `{id, name, ambient, hemi, key, fill, tint, background}` | store/types | definitions in data/presets |
| `LightingPresetId` | `'morning'\|'noon'\|'evening'\|'night'\|'warm'\|'cool'` | store/types | `Room.lighting` stores the id |
| `Material<TId>` + `MaterialId` | `{id, label, roughness, metalness, defaultColor}` | shared/contracts | catalogues in data/materials must satisfy it |
| `WallMaterial` / `FloorMaterial` / `CurtainMaterial` | string unions | store/types | wall: paint/brick/wood/tile/concrete/wallpaper · floor: wood/tile/marble/carpet/stone/parquet · curtain: cotton/velvet/linen/silk |
| `FurnitureType` | string union (20 items) | store/types | keys into data/furniture catalogue |
| `FurnitureItem` | `{id, type, position: Vec3, rotationY, scale, color?}` | store/types | `rotationY` radians; `scale` uniform |
| `Room` | `{kind, dimensions, wall, floor, curtain, bathroom, lighting}` | shared/contracts | room-configuration slice of a project |
| `RoomPreset` (+ `PresetFurniture`) | `{id, label, description, kind, width, depth, height, lighting, furniture[]}` | shared/contracts | data instances in data/presets |
| `DesignProject` (`RoomoraProject`) | `{id, name, createdAt, updatedAt, kind, dimensions, wall, floor, curtain, bathroom, lighting, furniture[]}` | store/types | = identity + `Room` fields + furniture; this is the saved JSON |
| `TransformMode` | `'translate' \| 'rotate' \| 'scale'` | shared/contracts | gizmo mode |
| `RoomoraStore` | state + actions interface | shared/contracts | implemented by useRoomoraStore |

## 3. Shared Zustand actions (initial set — implemented)

Selection: `select`, `setTransformMode`, `setDragging`
Project/room: `setName`, `setKind`, `setDimensions`, `setWall`, `setFloor`,
`setCurtain`, `setBathroom`, `setLighting`
Furniture: `addFurniture`, `updateItem`, `removeItem`, `duplicateItem`
Whole project: `applyPreset`, `loadProject`, `resetProject`
Full signatures: `RoomoraStore` in `src/shared/contracts.ts`.

## 4. Coordinate system & units (binding)

Metres · origin = room centre at floor (`y=0`) · X = width · Y = height ·
Z = depth (back wall negative Z) · furniture front = +Z at `rotationY=0`.
Exported as `COORDINATE_SYSTEM` from contracts. Never store cm/mm.

## 5. Saved-project JSON

`localStorage` key `roomora-project-v1` holds one serialised
`DesignProject` — wrapped in the v1 envelope since Task 005 (§8);
legacy bare values still load. JSON import/export (Project panel) uses
the bare `DesignProject` shape, validated via `normalizeProject`.
Any field rename/removal is a **breaking change**: bump the key/version,
migrate old saves in `loadInitialProject`/`loadProject`, and note it here.

## 6. Change policy

1. Propose shape changes in the PR description (§ risks) — never silently.
2. Update `contracts.ts` + this doc + all consumers in the same PR.
3. Keep aliases (`Wall` ⇄ `WallConfig`, `DesignProject` ⇄ `RoomoraProject`)
   until a coordinated cleanup task removes them.

## 7. Task 005 additions (additive — no breaking contract changes)

User-assigned Task 005 (core architecture) modularised the store
**internally**; the `RoomoraStore` interface, all shapes above, action
names/signatures, `DIM_LIMITS`, and `defaultProject()` are unchanged.

New shared module APIs (additive, below the contract layer):
- `store/validation.ts` — `normalizeProject(input, defaults): NormalizeResult`
  (the only gate for untrusted project data; see §5 update below).
- `store/persistence/projectStorage.ts` — `loadStoredProject`,
  `saveStoredProject`, `clearStoredProject`, `attachProjectPersistence`,
  `getStorageStatus`/`subscribeStorageStatus`, adapter seam for tests/SSR.
- `store/selectors.ts` — `useProject`, `useSelectedItem`, `useSelectedId`,
  `useTransformMode`, `useDragging` documented selector hooks.
- `lib/errors.ts` — `RoomoraError`, `reportError`, `onError`, `safeJsonParse`.
- Slice creators in `store/slices/*` implement `RoomoraStore`; the
  composition root is `store/useRoomoraStore.ts`.

## 8. On-disk format v1 (Task 005) + migration

`localStorage['roomora-project-v1']` now holds
`{ version: 1, savedAt, project }`. Pre-Task-005 raw project JSON under
the same key is still accepted and migrated on load (next save rewrites
the envelope). Future schema changes: bump `SCHEMA_VERSION` in
`projectStorage.ts`, add an unwrap/migration branch, note it here.
The exported/imported JSON file format is unchanged (bare `DesignProject`).

## 9. Asset catalog contract (Task 009, additive)

`AssetCatalogEntry` + `AssetModelSource` + `AssetCategory` (in
`contracts.ts`) define how UI catalog and 3D engine share assets;
`src/data/assetCatalogAdapter.ts` builds `ASSET_CATALOG` from
`FurnitureDef` (axis-mapped footprint). Cross-stack shape mappings and
the port order for the other agents' stacks: **docs/INTEGRATION-PLAN.md**
(register R1–R15). Design tokens referenced by UI contracts:
**docs/DESIGN-SYSTEM.md**.

## 10. Canonical viewport + DS notes (Task 013, additive)

- `WallVisibilityMode` (`'all'|'open'|'none'`) and `ViewportUiMode`
  (`'schematic'|'scene3d'`) live in `contracts.ts`. The former is
  implemented by the Task 010 engine (S1 cherry-pick; RoomShell will
  re-export it — one definition only). The latter is reserved for a
  possible S5 workspace shell; no runtime behaviour yet.
- Module ownership + cross-stack mappings (moh/yousef shapes → canonical):
  `docs/INTEGRATION-EXECUTION-PLAN.md` §4–§5. Canonical store, envelope
  persistence and `DesignProject` shape are unchanged by Task 013.
- Design System v2 tokens are canonical (cream/white/turquoise);
  see `docs/DESIGN-SYSTEM.md`.
