# Roomora — Shared Contracts (PROPOSED)

> This file is authored by **Agent 02 (Mostafa)** on branch
> `feature/mostafa/task-002-3d-engine`. The task brief states: *"If the shared
> contract is not ready, create your work in an isolated branch and document the
> proposed interfaces."* No prior `docs/SHARED-CONTRACTS.md` existed, so the
> interfaces below are **proposed** and should be ratified by the project lead
> and the other three agents before anyone builds against them.

## 1. Coordinate system

- Units: **meters**.
- Origin: floor centre at `y = 0`.
- Axes: `X = width`, `Z = depth`, `Y = up`.
- Room spans `X ∈ [-width/2, +width/2]`, `Z ∈ [-depth/2, +depth/2]`.

## 2. Core types (`src/types/room.ts`)

| Type | Purpose |
|------|---------|
| `RoomPresetId` | `'3x4' \| '4x4' \| '4x5' \| '5x6'` |
| `RoomDimensions` | `{ width, depth, height }` |
| `FloorMaterialType` | `'wood' \| 'tile' \| 'carpet' \| 'stone'` |
| `LightingPresetId` | `'day' \| 'sunset' \| 'night'` |
| `RoomMaterials` | wall/floor colours, floor material, roughness, ceiling |
| `FurnitureType` | 12 primitive kinds (see catalog) |
| `FurnitureItemState` | `{ id, type, position, rotationY, color }` |
| `RoomProject` | serialisable project (version 1) |
| `RoomStore` | Zustand store interface (state + actions) |

## 3. State store (`src/store/roomStore.ts`)

Zustand store matching `RoomStore`. Single source of truth; components subscribe
with selectors to avoid unnecessary re-renders.

**Actions:** `setPreset`, `setDimensions`, `setMaterials`, `setLighting`,
`addFurniture`, `removeFurniture`, `updateFurniture`, `selectFurniture`,
`clearFurniture`, `requestCameraReset`, `requestExport`, `saveProject`,
`loadProject`, `resetProject`.

**Non-state signals:** `cameraResetCounter`, `exportCounter` (increment to ask
the 3D layer to react), `selectedFurnitureId`, `lastSavedAt`.

## 4. Furniture integration contract (for Agent handling GLB assets)

`FurnitureItem` renders a primitive from `FurnitureMesh`. To swap in GLB models,
add `modelUrl?: string` + `footprint` to the catalog entry and replace the
primitive group with `<primitive object={gltf.scene} />`. The store, selection
logic and `TransformControls` wiring are **unchanged** — they operate on the
`Object3D` ref, not the geometry.

Clamp util `clampPositionToRoom(pos, rotY, type, dims)` (in
`features/room/hooks/useClampToRoom.ts`) keeps items inside the room and must be
reused by every agent that moves furniture so bounds stay consistent.

## 5. Persistence

`saveProject` / `loadProject` use `localStorage` key `roomora-project-v1`
serialising `RoomProject` (version 1). Any agent extending the project must
bump `version` and keep backward-compatible migration.

## 6. Module map (this branch)

```
src/types/room.ts                       – shared types
src/store/roomStore.ts                  – Zustand store
src/features/room/presets.ts            – 4 room presets + clamp
src/features/room/furnitureCatalog.ts   – 12 furniture kinds + factory
src/features/room/hooks/useClampToRoom.ts
src/features/room/hooks/useFloorTexture.ts
src/features/room/hooks/useResetCamera.ts
src/features/room/components/Floor.tsx
src/features/room/components/Walls.tsx
src/features/room/components/Ceiling.tsx
src/features/room/components/RoomGeometry.tsx
src/features/room/components/furnitureMeshes.tsx
src/features/room/components/FurnitureItem.tsx
src/features/room/components/FurnitureLayer.tsx
src/features/scene/Lighting.tsx
src/features/scene/CameraRig.tsx
src/features/scene/ExportCanvas.tsx
src/features/scene/RoomCanvas.tsx
src/features/controls/RoomControls.tsx  – demo control panel (Persian/RTL)
```

## 7. Integration requirements for other agents

- Do **not** edit store actions without updating this contract.
- Bathroom materials (Agent task) should extend `RoomMaterials` (e.g. add
  `bathroom` sub-object) — keep the base `RoomMaterials` shape.
- Export image feature lives in `ExportCanvas.tsx`; call `requestExport()`.
- Reset camera lives in `useResetCamera`; call `requestCameraReset()`.
