# Roomora — Task Board & Dependencies

> **Agent 01 (MHM) · Task 001 maintains this board.**
> Status key: ✅ done · 🔄 in progress · ⏳ queued · ⛔ blocked

## Task list

| ID | Title | Owner | Depends on | Status |
|---|---|---|---|---|
| 001 | Repository foundation, architecture & application shell | Agent 01 — MHM | — (initial repo existed locally; see AGENT-REPORT §8 for GitHub blocker) | ✅ this branch |
| 002 | 3D scene hardening: RoomShell windows/curtains polish, gizmo UX pass | Agent 02 | 001 (contracts + Viewport seam frozen) | ⏳ queued |
| 003 | GLB model pipeline: loader seam in FurnitureModel + first 3 assets (sofa, bed, tv) | Agent 02 | 002 | ⏳ queued |
| 004 | Materials refresh: texture quality pass (brick/tile/marble), new swatches | Agent 03 | 001 | ⏳ queued |
| 005 | Core application architecture & functional foundation (modular sliced store, versioned persistence, validation, error handling) — **user-assigned Task 005** | Agent 01 — MHM | 001 | ✅ this branch |
| 006 | Furniture panel UX: search/filter, recent items | Agent 04 | 001 | ⏳ queued |
| 007 | Persistence v2: versioned schema key + migration tests (old-save import) | Agent 04 | 001 | ⏳ queued |
| 008 | Cloud sync design (Supabase): projects table + auth spike — **design doc first, no code until approved** | Agent 04 | 007 | ⏳ queued |
| 009 | QA pass: preset×preset browser matrix, mobile layout, a11y labels | Agent 04 (+all) | 002–008, 010, integration phases | ⏳ queued (after integration) |
| 009-core | Core integration preparation & architecture hardening (user-assigned Task 009) | Agent 01 — MHM | 001, 005 | ✅ this branch — see docs/INTEGRATION-PLAN.md |
| 010 | Lighting polish: per-preset verification screenshots, night-mode lamp balance | Agent 03 | 001 | ⏳ queued |

## Dependency map

```
001 Foundation & contracts (MHM) ──┬─▶ 002 Scene hardening ──▶ 003 GLB pipeline
                                   ├─▶ 004 Materials refresh
                                   ├─▶ 010 Lighting polish
                                   ├─▶ 006 Furniture panel UX
                                   └─▶ 007 Persistence v2 ──▶ 008 Cloud sync (design)
002–008, 010 ──▶ 009 QA matrix
```

## Rules

- A task starts only when its dependencies are ✅ on `main` (merged), or the
  coordinator explicitly allows stacking on the dependency branch.
- Contract-affecting tasks (002/003/007 especially) must update
  SHARED-CONTRACTS.md in the same PR.
- Suggest new tasks via PR to this file (Agent 01 merges board changes).
