# `src/integration/` — canonical integration adapters (prepared in Task 013)

This folder is the **only** sanctioned home for cross-stack adapters.
Nothing here imports another agent's store or types wholesale; every file
translates between that stack's shapes and the canonical contracts in
`src/shared/contracts.ts` (see `docs/INTEGRATION-EXECUTION-PLAN.md`).

## Planned adapters (by stage — create only when their stage starts)

| File | Stage | Purpose |
|---|---|---|
| *(asset registration lives in `src/data/assetCatalogAdapter.ts`)* | S2 | GLB overrides for the Kenney/Vinish models; folder stays in `data/` to avoid a second catalog |
| `mohUiAdapter.ts` | S5 (decision-gated) | Maps Task 011 UI components (which expect `PlacedFurnitureItem{x,z,rotation°,instanceId}`, `dimensions.length`, `roomora_projects_v1`) onto the canonical sliced store (`FurnitureItem.id`, `Vec3`, radians, `depth`, envelope v1). The 011 store itself is **not** imported |
| `engineSceneAdapter.ts` | S5 | Only if the 011 `ViewportHost` slot is adopted: wraps canonical `Viewport` (010 engine) behind the `RoomSceneComponent` prop shape |

## Rules

1. Canonical contracts change **additively only**, via the coordinator.
2. Adapters are pure mappers (no store instances of their own, no storage).
3. Each adapter ships with unit tests (`src/integration/__tests__/`) before
   the stage that consumes it is accepted.
4. If an adapter is not needed by its stage gate, the stage is re-planned —
   do not create speculative adapter code.
