# Roomora — Shared Contracts (PROPOSED)

> This file is authored by **Agent 02 (Mostafa)** on branch
> `feature/mostafa/task-006-3d-engine` (Task 006 — Interactive 3D Room Engine;
> supersedes the Task 002 branch). The task brief states: *"If the shared
> contract is not ready, build an adaptable adapter and document the proposed
> interface."* The interfaces below are **proposed** and should be ratified by
> the project lead and the other agents before anyone builds against them.
> Engine/app communication goes through the adapter in
> `src/features/engine/` so the main app never imports engine internals.

## 1. Coordinate system

- Units: **meters**.
- Origin: floor centre at `y = 0`.
- Axes: `X = width`, `Z = depth`, `Y = up`.
- Room spans `X ∈ [-width/2, +width/2]`, `Z ∈ [-depth/2, +depth/2]`.
- Wall thickness (0.1 m) sits outside this rectangle: the inside faces align
  with the floor edges, so the clear interior size is exactly
  `width × depth × height`.

## 2. Core types (`src/types/room.ts`)

| Type | Purpose |
|------|---------|
| `RoomPresetId` | `'3x4' \| '4x4' \| '4x5' \| '5x6'` |
| `RoomDimensions` | `{ width, depth, height }` |
| `FloorMaterialType` | `'wood' \| 'tile' \| 'carpet' \| 'stone'` |
| `WallMaterialType` | `'painted' \| 'plaster' \| 'tile' \| 'woodPanel'` |
| `WallVisibilityMode` | `'all' \| 'open' \| 'none'` — `open` hides the camera-facing (front/right) walls for interior inspection |
| `WallId` | `'back' \| 'front' \| 'left' \| 'right'` (mesh names: `wall-back-*`, `wall-front`, …) |
| `TransformMode` | `'translate' \| 'rotate'` — active furniture gizmo mode |
| `LightingPresetId` | `'day' \| 'sunset' \| 'night'` |
| `RoomMaterials` | wall/floor colours + material kinds, roughness, ceiling |
| `FurnitureType` | 12 primitive kinds (see catalog; GLB via optional `modelUrl`) |
| `FurnitureItemState` | `{ id, type, position, rotationY, color }` |
| `RoomProject` | serialisable project (version 1) incl. `wallVisibility` |
| `RoomStore` | Zustand store interface (state + actions) |

## 3. State store (`src/store/roomStore.ts`)

Zustand store matching `RoomStore`. Single source of truth; components subscribe
with selectors to avoid unnecessary re-renders.

**Actions:** `setPreset`, `setDimensions`, `setMaterials`, `setWallVisibility`,
`setLighting`, `addFurniture(type, placement?) → id`, `removeFurniture`,
`updateFurniture`, `selectFurniture`, `clearFurniture`, `setTransformMode`,
`requestCameraReset`, `requestExport`, `getProject`, `replaceProject`,
`saveProject`, `loadProject`, `resetProject`.

All mutating actions clamp furniture footprints inside the room (changing
dimensions/preset re-clamps every item), so no caller can place furniture
outside the interior.

**Non-serialised signals:** `cameraResetCounter`, `exportCounter` (increment
to ask the 3D layer to react), `selectedFurnitureId`, `transformMode`,
`lastSavedAt`.

### 3.1 Engine adapter (`src/features/engine/`)

App code should command the engine through the adapter instead of importing
engine internals:

```ts
import { useRoomEngine } from './features/engine';

const engine = useRoomEngine(); // or createRoomEngineAdapter(mainStore)
engine.setPreset('4x5');
engine.setWallVisibility('open');   // 'all' | 'open' | 'none'
engine.setMaterials({ wallMaterial: 'tile', wallColor: '#dfe8e4' });
const id = engine.addFurniture('sofa', { position: [0, 0, -1], rotationY: 0 });
engine.moveFurniture(id, [1, 0, -0.5]);
engine.rotateFurniture(id, Math.PI / 4);
engine.setTransformMode('rotate');
engine.resetCamera();
engine.saveProject();
engine.replaceProject(unknownPayload); // normalised + clamped
```

`createRoomEngineAdapter(storeApi)` accepts any Zustand store implementing
`RoomStore` (defaults to the built-in store), so the engine can be re-pointed
at the app's main store without touching Canvas components.

## 4. Furniture integration contract (for Agent handling GLB assets)

`FurnitureItem` renders a primitive from `FurnitureMesh`. To swap in GLB models,
add `modelUrl?: string` + `footprint` to the catalog entry and replace the
primitive group with `<primitive object={gltf.scene} />`. The store, selection
logic and `TransformControls` wiring are **unchanged** — they operate on the
`Object3D` ref, not the geometry.

Clamp util `clampPositionToRoom(pos, rotY, type, dims)` (pure, in
`features/room/clampPosition.ts`; re-exported by `hooks/useClampToRoom.ts`)
keeps items inside the room and must be reused by every agent that moves
furniture so bounds stay consistent. The store and the engine adapter already
apply it on every mutation.

## 5. Persistence

`saveProject` / `loadProject` use `localStorage` key `roomora-project-v1`
serialising `RoomProject` (version 1). Loading always passes through
`normalizeRoomProject` (`src/features/room/project.ts`): missing fields get
defaults, invalid enum/colour values are replaced, dimensions are clamped to
the shared limits and furniture is clamped inside the room. Legacy shapes are
accepted (`wallsVisible: boolean`, a `visibleWalls` record, projects saved
before `wallMaterial` existed). Any agent extending the project must keep
`normalizeRoomProject` backward-compatible; bump `version` only for breaking
shape changes.

## 6. Module map (this branch)

```
src/types/room.ts                       – shared types
src/store/roomStore.ts                  – Zustand store (clamping actions)
src/features/engine/                    – adapter API for the main app
  roomEngineAdapter.ts                  – createRoomEngineAdapter + roomEngine singleton
  useRoomEngine.ts                      – useRoomEngine() hook
src/features/room/presets.ts            – 4 room presets + dimension clamp
src/features/room/project.ts            – normalizeRoomProject (legacy-safe)
src/features/room/clampPosition.ts      – pure footprint clamp (single source)
src/features/room/furnitureCatalog.ts   – 12 furniture kinds + factory (+ modelUrl)
src/features/room/hooks/useClampToRoom.ts
src/features/room/hooks/useFloorTexture.ts
src/features/room/hooks/useWallTexture.ts
src/features/room/hooks/useProceduralTexture.ts
src/features/room/hooks/useResetCamera.ts
src/features/room/components/Floor.tsx
src/features/room/components/Walls.tsx  – visibility modes + doorway wall
src/features/room/components/Ceiling.tsx
src/features/room/components/RoomGeometry.tsx
src/features/room/components/furnitureMeshes.tsx
src/features/room/components/FurnitureItem.tsx
src/features/room/components/FurnitureLayer.tsx – translate/rotate gizmo
src/features/scene/Lighting.tsx
src/features/scene/CameraRig.tsx
src/features/scene/ExportCanvas.tsx
src/features/scene/RoomCanvas.tsx
src/features/controls/RoomControls.tsx  – minimal engine test panel (Persian/RTL)
```

## 7. Integration requirements for other agents

- Do **not** edit store actions without updating this contract.
- Prefer the engine adapter (`useRoomEngine` / `createRoomEngineAdapter`) over
  direct store/engine imports from app code.
- Bathroom materials (Agent task) should extend `RoomMaterials` (e.g. add
  `bathroom` sub-object) — keep the base `RoomMaterials` shape and extend
  `normalizeRoomProject` defaults in the same change.
- Wall visibility is a project-level mode (`wallVisibility`); `open` hides the
  `front` and `right` walls only. Per-wall toggles can later reuse the named
  meshes (`wall-front`, `wall-right`, …) in `Walls.tsx`.
- Export image feature lives in `ExportCanvas.tsx`; call `requestExport()`
  (adapter: `exportImage()`).
- Reset camera lives in `useResetCamera`; call `requestCameraReset()`
  (adapter: `resetCamera()`). It frames the room by current dimensions.
