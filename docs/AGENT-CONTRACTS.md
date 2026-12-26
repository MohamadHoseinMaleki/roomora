# Roomora — Agent Contracts (collaboration rules)

> **Agent 01 (MHM) · Task 001.** Four independent agents, one repo.
> Rules below are binding; exceptions need coordinator sign-off in the PR.

## 1. Roles & file ownership

| Agent | Responsibility | Owned paths (edit freely inside your task) |
|---|---|---|
| **Agent 01 — MHM** (foundation & shell) | Repo/tooling, contracts, docs, app shell, Header/ControlPanel shell, Viewport seam | `docs/**`, `src/shared/**`, `src/pages/**`, `src/App.tsx`, `src/main.tsx`, `index.html`, `eslint.config.js`, `vite.config.ts`, `tailwind.config.js`, `tsconfig*.json`, `package.json`, `src/components/Header.tsx`, `src/components/ControlPanel.tsx`, `src/components/ui.tsx`, `src/scene/Viewport.tsx`, `src/scene/canvasBridge.ts` |
| **Agent 02 — 3D scene & furniture** | SceneCanvas, RoomShell, FurnitureModel (+ future GLB), gizmo/drag interaction | `src/scene/**` except `Viewport.tsx`/`canvasBridge.ts`, `src/data/furniture.ts` |
| **Agent 03 — room config & surfaces** | Materials/lighting catalogues + Room/Lighting panels, procedural textures | `src/data/materials.ts`, `src/data/presets.ts`, `src/scene/textures.ts`, `src/components/panels/RoomPanel.tsx`, `src/components/panels/LightingPanel.tsx` |
| **Agent 04 — project, persistence & QA** | Project panel, autosave/import/export seams, PNG export, test passes | `src/components/panels/ProjectPanel.tsx`, `src/components/panels/FurniturePanel.tsx`, `src/lib/utils.ts`, persistence parts of `src/store/useRoomoraStore.ts` |

Notes:
- `src/store/types.ts` + `src/shared/contracts.ts` are **shared**: edit only
  via the change policy in SHARED-CONTRACTS.md §6, with notice to all agents.
- `src/store/useRoomoraStore.ts` is shared implementation: coordinate before
  changing actions; prefer adding actions over reshaping existing ones.
- Outside your ownership → open a PR against the owner or coordinate first.
  Never overwrite another agent's unmerged work.

## 2. Branch & PR rules

- Branch format: `feature/<agent-name>/task-<NNN>-<slug>`
  (e.g. `feature/mhm/task-001-foundation`).
- **Never commit directly to `main`.** Pull/rebase latest `main` before starting.
- Small, descriptive commits; push the branch; open a PR when the task is done.
- PR must state: changed files, contract impact, integration needs, test evidence.
- Reviewers: at least the owner of any shared/owned path you touched.

## 3. Definition of done (per task)

1. Feature actually works in the running app (no fake buttons / TODO shells).
2. `npm run typecheck`, `npm run lint`, `npm run build` all pass.
3. Browser smoke-check performed (render + the touched interaction).
4. Docs updated if contracts/architecture changed (SHARED-CONTRACTS, TASKS, AGENT-REPORT).
5. Branch pushed + PR opened (or blocker + recovery steps reported immediately — see AGENT-REPORT).

## 4. Communication

- Report blockers immediately; document assumptions in the PR and in
  AGENT-REPORT.md. Incompatible architectural freelancing is not allowed:
  follow ARCHITECTURE.md layers and the store-only communication rule.
- UI text is Persian-first RTL for every agent (see PRD §4). Numbers/dates
  via `lib/utils` (`faNum`, `faDigits`, `faDate`).

## 5. Current assignments

See TASKS.md (task list + dependencies) and AGENT-REPORT.md §7 (agents).
Agent names for 02–04 are filled by the coordinator; roles above are fixed.
