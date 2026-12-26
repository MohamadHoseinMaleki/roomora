# Roomora — Architecture

> **Agent 01 (MHM) · Task 001.** Keep it simple: one store, one viewport
> boundary, panels are thin views over the store. Do not overengineer.

## 1. Layers

```
┌──────────────────────────────────────────────────────────────┐
│ App shell        src/App.tsx → src/pages/EditorPage.tsx       │
│                  Header + ControlPanel(sidebar) + Viewport    │
├──────────────────────────────────────────────────────────────┤
│ UI panels        src/components/panels/*                      │
│                  Thin views: read store, call store actions   │
├──────────────────────────────────────────────────────────────┤
│ Shared state     src/store/useRoomoraStore.ts (Zustand)       │
│                  src/shared/contracts.ts (canonical types)    │
│                  src/store/types.ts (base shapes)             │
├──────────────────────────────────────────────────────────────┤
│ 3D viewport      src/scene/Viewport.tsx  ← integration seam   │
│                  SceneCanvas · RoomShell · FurnitureModel     │
│                  textures · canvasBridge                      │
├──────────────────────────────────────────────────────────────┤
│ Data/catalogues  src/data/{furniture,materials,presets}.ts    │
└──────────────────────────────────────────────────────────────┘
```

## 2. Folder structure (ownership in AGENT-CONTRACTS.md)

```
src/
  main.tsx                 entry (StrictMode, imports index.css)
  App.tsx                  thin root → EditorPage
  pages/EditorPage.tsx     shell layout (Agent 01)
  components/
    Header.tsx  ControlPanel.tsx  ui.tsx     (shell + primitives)
    panels/{Room,Furniture,Lighting,Project}Panel.tsx
  scene/
    Viewport.tsx           3D integration interface (shell depends only on this)
    SceneCanvas.tsx        Canvas, lights, gizmo, selection toolbar
    RoomShell.tsx          walls/window/curtains/bathroom zone (props = Room slice)
    FurnitureModel.tsx     one stylized model per FurnitureType (GLB seam)
    textures.ts            procedural CanvasTextures (no external images)
    canvasBridge.ts        PNG export + camera reset bridge
  store/
    types.ts               base domain shapes + canonical aliases
    useRoomoraStore.ts     composition root (public API unchanged)
    defaults.ts            default project + per-kind wall/floor defaults
    validation.ts          normalizeProject() — gate for all untrusted data
    selectors.ts           documented selector hooks (useProject, ...)
    slices/{editor,room,materials,furniture,lighting,project}Slice.ts
    persistence/projectStorage.ts  versioned localStorage envelope + autosave
  shared/contracts.ts      canonical cross-agent contracts (Room, Material, ...)
  data/                    catalogues: furniture, materials, presets
  lib/utils.ts             Persian digits/dates, clamp, uid, download
docs/                      PRD · ARCHITECTURE · SHARED-CONTRACTS ·
                           AGENT-CONTRACTS · INTEGRATION · TASKS · AGENT-REPORT
```

## 3. State management conventions

- **One Zustand store** (`useRoomoraStore`, interface in `shared/contracts.ts`).
  Panels and scene communicate only through it — no prop drilling for project
  state, no direct Three.js mutation from React UI code.
- Updates are shallow `Partial<...>` patches via store actions
  (`setWall({ color })`, `updateItem(id, { rotationY })`, …).
- Every project mutation refreshes `updatedAt` inside the store.
- The store clamps furniture inside room bounds, so scene code sends raw
  gizmo values. Dimensions are clamped to `DIM_LIMITS` (in the store file).
- Ephemeral UI state (selected tab, toasts) stays in components; editor
  interaction state that the scene needs (`selectedId`, `transformMode`,
  `dragging`) lives in the store.
- Persistence (Task 005): `persistence/projectStorage.ts` autosaves a
  **versioned envelope** `{version, savedAt, project}` under the same
  `localStorage` key (`roomora-project-v1`), debounced, only when the
  `project` reference changes. Legacy raw-project values are migrated on
  load. All loaded/imported data passes `validation.normalizeProject`.
  Cloud sync (later) must replace this seam, not the actions.
- Errors (Task 005): `lib/errors.ts` (`reportError`/`onError` handler
  registry — future remote-reporter seam) and a Persian `ErrorBoundary`
  around the viewport and control panel in EditorPage.

## 4. 3D integration strategy

- **Viewport seam:** the shell renders `<Viewport/>` only. Internals
  (SceneCanvas etc.) are the 3D agent's domain.
- **Rendering:** react-three-fiber Canvas + drei OrbitControls/
  TransformControls; shadows on; `preserveDrawingBuffer` for PNG export.
- **Models:** MVP furniture is procedural (Three primitives in
  `FurnitureModel.tsx`) so the app runs offline with zero asset files.
  The seam is per-type: replacing a case with `useGLTF` GLB loading must
  not change store, panels, or saved projects (see INTEGRATION.md).
- **Textures:** procedural `CanvasTexture`s (`textures.ts`) generated from
  material + colour state and memoised; disposed on unmount.
- **Room shell:** `RoomShell` receives the room slice as typed props
  (dimensions/wall/floor/curtain/bathroom) and derives window/curtain/
  bathroom-zone geometry. Dollhouse convention: back + left walls full,
  right side a low pony wall, no ceiling — so the camera never loses the room.
- **Header↔canvas actions** (PNG export, camera reset) go through
  `canvasBridge.ts`, registered by the canvas; UI never touches WebGL directly.

## 5. Coordinate system (binding for all agents)

- Units: **metres** everywhere in state and scene code.
- Origin: room centre at floor level (`y=0` = floor surface).
- `X` = room width · `Y` = height · `Z` = room depth.
- Back wall at negative Z; default camera at positive Z/X/Y looking to centre.
- `rotationY` in radians; furniture front faces `+Z` at rotation 0.

## 6. Styling / RTL foundation

- `index.html`: `<html lang="fa" dir="rtl">`, Vazirmatn from Google Fonts
  (Tahoma/system fallback offline).
- Tailwind theme: `ink` (surfaces) + `roomora` (warm orange brand) in
  `tailwind.config.js`; shared primitives in `components/ui.tsx`
  (Section, SliderRow, Toggle, MaterialChips, ColorSwatches, …).
- Numeric readouts use Persian digits (`lib/utils.faNum/faDigits`) and
  Jalali dates (`Intl.DateTimeFormat('fa-IR')`).

## 7. Asset catalog & integration (Task 009)

UI catalog and 3D engine both consume `AssetCatalogEntry`
(`src/shared/contracts.ts`); concrete data is adapted in
`src/data/assetCatalogAdapter.ts` (`ASSET_CATALOG`). GLB assets register
as `model:{kind:'gltf', url, license}` overrides — see
`src/assets/README.md` and the multi-stack port plan in
**docs/INTEGRATION-PLAN.md** (four parallel stacks, inconsistency
register R1–R15, phased port order). Design tokens:
`src/design-system/tokens.ts` → docs/DESIGN-SYSTEM.md.
Canonical ownership, exact stage order (S0–S7), gates and rollback:
**docs/INTEGRATION-EXECUTION-PLAN.md** (Task 013). Licence inventory for
harvested assets: docs/THIRD-PARTY-NOTICES.md. DS v2 palette (cream
canvas `#f8f6f2`, white surfaces, turquoise accent `#1b5c63`) is defined
in tokens.ts/tailwind.config.js/index.css and applied to components in
stage S3; legacy dark classes remain until then.

## 8. Quality gates

- `npm run typecheck` — `tsc --noEmit`, strict + noUnusedLocals/Parameters.
- `npm run lint` — ESLint 9 flat config (`eslint.config.js`) + tsc.
- `npm run build` — tsc + Vite production build.
- `npm test` — Vitest unit suite (`src/store/__tests__/`): validation, persistence, store contract.
- Runtime smoke-check in a real browser before claiming a feature done.
