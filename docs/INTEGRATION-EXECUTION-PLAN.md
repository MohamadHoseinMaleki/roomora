# Roomora — Integration Execution Plan (Task 013)

> **Canonical execution plan.** Supersedes the *execution-order* part of
> `docs/INTEGRATION-PLAN.md` (Task 009 audit stays valid as history).
> Prepared by Agent 01 (MHM) on `feature/mhm/task-013-integration-execution-plan`
> (base: Task 009 @ `fe1c683`). **No merges performed in Task 013; `main`
> untouched; no agent code deleted.** Coordinator-approved, stage-gated
> transfer of Tasks 009–012 into one canonical project.

## 0. Decisions taken in this plan (binding unless coordinator objects)

1. **`main` (MHM stack) is the canonical base.** Structure preserved:
   sliced Zustand store, envelope-v1 persistence, `src/scene/*` engine,
   `src/shared/contracts.ts`. No wholesale replacement by any other stack.
2. **Stack versions stay:** React 18.3, R3F 8.17, three 0.169, zustand 4.5,
   Vite 5, **Tailwind 3.4** (moh's Tailwind v4 and agent-1/yousef's
   React 19/R3F 9 are *not* adopted; their code is ported/adapted instead).
3. **Design System v2 (canonical):** cream canvas `#f8f6f2`, white surfaces
   `#ffffff`, deep-turquoise accent `#1b5c63` — values from Task 011,
   translated to Tailwind v3 in Task 013 (`src/design-system/tokens.ts`,
   additive Tailwind colours, `:root` CSS vars). Dark ink/orange is legacy.
4. **009 and 010 are native to main** (010 is literally `main` + 1 commit);
   **011 and 012 are unrelated-root stacks** and are ported file-by-file,
   never branch-merged.
5. Every stage = own branch + PR + green gates (`test/typecheck/lint/build`
   + browser smoke) → tag `integration-sN-accepted`. Rollback = revert the
   stage PR (previous stage branch/tag stays green). Final promotion to
   `main` happens only at S7 with coordinator approval.

## 1. Branch inventory (verified 2026-12-26 via `git ls-remote` + fetch)

| Task | Branch | Tip | Base / merge-base with `main` | Ahead vs main |
|---|---|---|---|---|
| — | `main` | `d3e0c5b` | — | — |
| 009 (MHM) | `feature/mhm/task-009-integration-prep` | `fe1c683` | `d3e0c5b` (direct child) | +1 / −0 |
| 010 (Mostafa) | `feature/mostafa/task-010-3d-engine-stabilization` | `d906528` | `d3e0c5b` (direct child) | +1 / −0 |
| 011 (Moh) | `feature/moh/task-011-ui-refinement` | `fddde7e` | **NONE** (own root `21d150d`) | +5 / −7 |
| 012 (Yousef) | `feature/yousef/task-012-assets` | `d4869a5` | **NONE** (root = agent-1 `1f4a212`) | +4 / −7 |

History chains: 011 = `21d150d → d8ef0ed (003) → 0aeca5b → dd88ad1 (007) → fddde7e (011)`;
012 = `1f4a212 (agent-1) → 982753a (004) → 91cbe52 (008) → d4869a5 (012)`.
010's older stack (002/006, `src/features/*` engine) is **superseded by his
own 010**, which was rebuilt directly on canonical `main` — strong evidence
the main structure is the agreed base.

**Merge simulation:** `git merge-tree` of 009-tip + 010-tip → **0 conflict
markers** (disjoint file sets, §3). 011/012 cannot be merged (unrelated
histories + 13 add/add-or-divergent paths each) — file-level port only.

## 2. What each task actually contains (delta scope)

| Task | Real delta vs its own base | New deps? |
|---|---|---|
| 009 | 11 new files (tests, DS tokens, asset adapter, docs) + 9 modified (contracts additive, CSS vars, package vitest, docs) | dev: vitest |
| 010 | **3 source files**: `RoomShell.tsx` (WallVisibilityMode all/open/none, memo, texture dispose), `SceneCanvas.tsx` (dimension templates 3×4/4×4/4×5/5×6, wall-mode control, drag-commit-once, shared clamp), `furnitureSlice.ts` (`rotatedHalfExtents`/`clampXZInsideRoom` exact axis clamps) + report + 11 screenshots. **No contract/shape change, no new deps** | none |
| 011 | vs 007: 15 files refined (TopToolbar, SchematicRoomPreview, MaterialPanel, `exportCanvas.ts` +359, palette polish); total stack: 49 branch-only files (UI kit `components/ui/*` ×15, `components/editor/*` ×8, `features/editor-ui/*` ×15, own contracts/store/data). Palette = **cream/white/teal already** (`src/styles/globals.css` @theme) | `@fontsource/vazirmatn`, Tailwind **v4**, zustand 5 (all *not* adopted, §0.2) |
| 012 | vs 008: audit only — **27 GLBs validated (434,792 B, 5,080 tris, 0 err/0 warn)**, new Vinish CC-BY wardrobe GLB + licence, metadata fixes, `scripts/validate-assets.py`. Total stack adds: 26 Kenney GLBs, 27 thumbnails, 18 material JPGs, catalog JSON, 3 local fonts, `src/data/assetCatalog.ts` | three 0.180/R3F 9 stack (*not* adopted; files are static) |

## 3. Exact conflict / duplication register (paths)

Tree-hash comparison vs `main` (61 files). **Both-different** = same path,
different content (true conflicts if merged naively):

- **009 (9):** `README.md`, `docs/AGENT-REPORT.md`, `docs/ARCHITECTURE.md`,
  `docs/SHARED-CONTRACTS.md`, `docs/TASKS.md`, `package.json`,
  `package-lock.json`, `src/index.css`, `src/shared/contracts.ts`
- **010 (3):** `src/scene/RoomShell.tsx`, `src/scene/SceneCanvas.tsx`,
  `src/store/slices/furnitureSlice.ts` — **disjoint from 009's set ⇒ clean**
- **011 (13):** `.gitignore`, `README.md`, `index.html`, `package-lock.json`,
  `package.json`, `src/App.tsx`, `src/data/furniture.ts`,
  `src/data/materials.ts`, `src/data/presets.ts`, `src/main.tsx`,
  `src/store/useRoomoraStore.ts`, `tsconfig.json`, `vite.config.ts`
  (+48 main-only files absent in 011; only `src/vite-env.d.ts` identical)
- **012 (13):** `.gitignore`, `README.md`, `index.html`, `package-lock.json`,
  `package.json`, `src/App.tsx`, `src/data/materials.ts`,
  `src/data/presets.ts`, `src/main.tsx`, `tailwind.config.js`,
  `tsconfig.json`, `vite.config.ts`, `src/index.css`
  (+104 branch-only files; only `postcss.config.js` identical)

**Resolution rule for every both-different path: `main` wins.** The other
version enters only through its stage port (S1–S6) with review — never by
branch merge, never by `checkout -- <path>` overwriting canonical files
(except the S1 cherry-pick, which is a reviewed 3-file patch, and S2 static
assets, which are new paths under `public/`).

Branch-only (safe to copy after review): 009→11 files; 010→12 (report +
screenshots); 011→49 (UI/features/contracts — copy ≠ adopt, §5/S4–S5);
012→104 (75 under `public/`, 3 scripts, 7 docs, 16 `src/` — of which only
data/docs are harvest sources; its `src/App.tsx` etc. are rejected).

## 4. Canonical ownership per module (which version is the reference)

| Module | Canonical source | Verdict for others |
|---|---|---|
| Entry/shell (`main.tsx`, `App.tsx`, `pages/EditorPage.tsx`) | main | 011/012 rejected |
| Store (`store/useRoomoraStore.ts` + `slices/*`, `defaults`, `selectors`) | main (sliced, zustand 4.5) | moh store (898 lines, own shapes) **rejected as code**; its *features* (history, toasts, multi-project) re-enter via S5/S6 adapters. Mostafa `roomStore` (006) already abandoned by 010 |
| Persistence (`persistence/projectStorage.ts`, key `roomora-project-v1`, envelope v1) | main | moh `roomora_projects_v1` + agent-1 `savedProjects[]` are S6 migration *inputs* only |
| Validation (`store/validation.ts`, `lib/errors.ts`) | main | — |
| Contracts (`shared/contracts.ts`) | main + additive (009 AssetCatalog, 013 WallVisibility/ViewportUiMode) | moh `contracts/roomora.ts`, mostafa `types/room.ts`, agent-1 `types.ts` = adapter inputs, never imported by canonical code |
| Data (`data/furniture.ts`, `materials.ts`, `presets.ts`) | main | yousef `assetCatalog.ts` converted into `assetCatalogAdapter` overrides (S2); moh `data/lighting.ts` presets mapped (S5) |
| 3D scene (`scene/Viewport.tsx` seam, `RoomShell`, `SceneCanvas`, `FurnitureModel`, `textures`, `canvasBridge`) | main structure + **010 cherry-pick** | mostafa 006 `features/{room,scene,engine}` not imported; 010 *is* his engine on main |
| Panels/UI (`components/ui.tsx`, `components/panels/*`, `Header`, `ControlPanel`) | main until S4/S5 | moh `components/ui/*` primitives become canonical in S4 (ported onto DS v2 + Tailwind v3); moh editor panels candidate in S5 |
| Export | main `canvasBridge` (PNG) | moh `utils/exportCanvas.ts` evaluated at S6 (may replace/supplement) |
| Design tokens | **011 palette** in main's token files (013 done additively) | 009 dark palette = legacy mapping only |
| Fonts | Google Fonts Vazirmatn (main) | local woff2 (012) optional S6 |
| Assets (GLB/textures/thumbs/catalog) | **012 branch files** (static) | licence texts per `docs/THIRD-PARTY-NOTICES.md` |
| Docs | main `docs/*` canonical | 010 report, 012 audit/catalog docs copied as stage artifacts; 011 `INTEGRATION_CONTRACT.md` archived as S5 input |

## 5. Cross-stack shape mapping (for S5 adapter; canonical ← moh 011)

| Canonical (main) | Moh 011 | Conversion |
|---|---|---|
| `dimensions.depth` | `dimensions.length` | rename; clamp to main DIM_LIMITS (his 12 m max ≠ canonical 9 m) |
| `FurnitureItem.id` | `instanceId` | rename |
| `FurnitureItem.type` (20 types) | `catalogId` (own catalog) | id-mapping table in adapter; unmapped → dropped with warning at import |
| `position:[x, baseY, z]` | `x`, `z` scalars | y from catalog `baseY` |
| `rotationY` radians | `rotation` degrees 0..359 | rad = deg·π/180 |
| `wall{material,color}`, `floor{...}` | `materials{wallFinishId, floorMaterialId, wallColorId,...}` | enum+colour-id → canonical enums/hex via mapping tables |
| `curtain{color(hex), material, open 0..1}` | `curtain{colorId, style, openPercent, lengthStyle}` | percent→fraction; colorId→hex lookup; style/length = future additive fields |
| `lighting.preset` (morning/noon/evening/night/warm/cool) | own preset ids + Kelvin/intensity | preset mapping table (S5) |
| envelope v1 `roomora-project-v1` | `roomora_projects_v1` list | S6 v2 migration; never share the key during testing (§3 risk R10 of 009 plan) |

Yousef size caution (S2): his catalog `sizeMeters`/audit bbox are
**x×y×z = width×height×depth** — register GLB footprints from the audit
bbox by axis name, never by tuple position (agent-1's old `SizeTuple`
order differs). Two known orientation offsets are documented in his
catalog (bed 90°, tv 180°) and must be carried into the adapter overrides.

## 6. Stage execution plan (exact order, files, gates, rollback)

Common gate every stage: `npm test` + `npm run typecheck` + `npm run lint`
+ `npm run build` green, dev-server browser smoke, PR review. Stage branch
is cut from the previous accepted stage tip.

### S0 — Canonical freeze (Task 013, this branch) ✅
- **Files:** `docs/INTEGRATION-EXECUTION-PLAN.md`, `docs/THIRD-PARTY-NOTICES.md`,
  `docs/DESIGN-SYSTEM.md` (v2), `src/design-system/tokens.ts` (+test),
  `tailwind.config.js` (additive DS v2), `src/index.css` (additive vars),
  `src/shared/contracts.ts` (additive types), `src/integration/README.md`,
  doc cross-links. **Runtime behaviour unchanged** (additive only).
- **Acceptance:** 18 unit tests pass; build size ≈ unchanged; smoke renders.
- **Rollback:** revert this branch's commit; nothing depends on it yet.

### S1 — Engine stabilization (010) — first code stage
- **Source:** `d906528` on `feature/mostafa/task-010-3d-engine-stabilization`.
- **Transfer (exact):** `git cherry-pick d906528` → expected diff **only**:
  `src/scene/RoomShell.tsx`, `src/scene/SceneCanvas.tsx`,
  `src/store/slices/furnitureSlice.ts`, `docs/TASK-010-REPORT.md`,
  `docs/task-010-assets/*.png` (11). If diff exceeds this set → stop.
- **Depends:** S0 (contracts already carry `WallVisibilityMode` type; the
  cherry-picked `RoomShell` also exports it — dedupe to one definition:
  keep the type in `contracts.ts`, `RoomShell` re-exports it).
- **Tests:** existing suite + new unit tests for `clampXZInsideRoom`/
  `rotatedHalfExtents` (0°/45°/90°, scale 1.9, tiny room); browser: wall
  modes all/open/none, 4 dimension templates, drag-outside clamp, gizmo
  rotate/scale commit-once, PNG export still works.
- **Acceptance:** gates green; zero page errors; screenshots 05–07,10 of
  his report reproduced; bundle delta only from the 3 files.
- **Rollback:** `git revert <s1-merge>` on the stage branch (or drop the
  stage PR); S0 tip unaffected.

### S2 — Asset library (012 static files + licence-safe registration)
- **S2a files (exact, from `d4869a5`, new paths only):**
  `public/models/kenney-furniture/` (26 `.glb` + `LICENSE-CC0.txt`),
  `public/models/third-party/wardrobe.glb` + `LICENSE-VINISH-CC-BY.txt`,
  `public/thumbnails/kenney-furniture/*.png` (27) + `public/thumbnails/third-party/wardrobe.png`,
  `public/textures/materials/*.jpg` (18), `public/catalog/roomora-assets.json`,
  `scripts/validate-assets.py`, `scripts/export-asset-catalog.mjs`,
  `docs/ASSET-AUDIT-012.md`, `docs/ASSET-CATALOG.md`, `docs/TEST-REPORT-TASK-012.md`.
  Copy via `git checkout d4869a5 -- <paths>` per directory (never `src/`).
  Total ≈ 2.0 MB; GLBs 434,792 B. **Licence gate:** both LICENSE files on
  disk + Vinish credit in README/notices/catalog (acceptance, §S2c).
- **S2b code:** extend `src/data/assetCatalogAdapter.ts` overrides from the
  012 catalog (url/license/footprint-by-axis/orientation offsets);
  add GLB branch in `FurnitureModel` (`kind:'gltf'` → `useGLTF` lazy,
  procedural fallback on error via existing ErrorBoundary pattern,
  tint via catalog `tintMaterials` where applicable). No store/UI changes.
- **Depends:** S1 (engine seam stable). Fonts/thumbnails UI use = S4/S6.
- **Tests:** `python3 scripts/validate-assets.py` (0 err/0 warn after path
  adaptation) on the copied tree; HTTP 200 for every URL in the JSON;
  browser: one GLB per room kind renders (living/bedroom/bathroom),
  blocked-GLB route → procedural fallback visible, no pageerror;
  wardrobe attribution visible in credits surface.
- **Acceptance:** audit reproduced on canonical tree; sizes/tris match
  `ASSET-AUDIT-012.md`; fallback screenshot; licence grep hits.
- **Rollback:** S2a = delete copied dirs (untracked-in-main paths);
  S2b = revert adapter/model commit. Procedural app keeps working.

### S3 — Design System v2 migration (cream/white/turquoise applied)
- **Files (in order):** `src/components/ui.tsx` → `Header.tsx` →
  `components/panels/*.tsx` → `ControlPanel.tsx` → `pages/EditorPage.tsx`
  → `index.css` body/links → remove legacy `roomora`/`ink` colours from
  `tailwind.config.js` + legacy vars (last step, own commit).
  Mapping: `bg-ink-900→bg-canvas`, panels `bg-ink-800→bg-surface`,
  borders `white/10→border-line`, text `slate-100/300/400→inkWarm*`,
  primary `roomora-500→accent`, hovers `roomora-600→accent-hover`,
  focus rings → `accent`. (Full table: DESIGN-SYSTEM.md §6.)
- **Depends:** S0 tokens (done); independent of S2 — may run parallel.
- **Tests:** tokens test stays green; screenshots desktop/tablet/mobile
  per preset; contrast spot-checks (body text on canvas/surface);
  `grep -r "ink-9\|roomora-" src/components src/pages` empty at stage end.
- **Acceptance:** no dark surfaces left in chrome (3D canvas excluded);
  Persian digits/labels unchanged; gates green.
- **Rollback:** per-file commits ⇒ revert single components; final
  legacy-colour removal is its own revertible commit.

### S4 — UI primitives port (moh kit → canonical `src/components/ui/`)
- **Files:** copy from `fddde7e`: `Badge, Button, Card, EmptyState,
  ErrorState, IconButton, Input, LoadingState, Modal, SectionHeader,
  SegmentedControl, Slider, SuccessBanner, Swatch, ToastContainer,
  index.ts` (15 under `src/components/ui/`). **Port checklist:**
  Tailwind v3 names (`border-border→border-line`, `text-ink→text-inkWarm`,
  `bg-accent*` already matches, `shadow-[var(--shadow-*)]→shadow-warm-*`,
  `rounded-[var(--radius-*)]→rounded-md/lg`, v4-only `h-13/w-13→h-[52px]`),
  `@fontsource` import dropped (CDN font stays), no store imports inside
  primitives. Then migrate `ui.tsx` consumers panel-by-panel; delete
  `ui.tsx` in a final own commit.
- **Depends:** S3 (tokens applied) — primitives land directly in DS v2.
- **Tests:** each primitive exercised in-situ (buttons work, Modal focus
  trap/esc, Toast queue, Slider Persian value); keyboard-only pass;
  mobile layout screenshots.
- **Acceptance:** `src/components/ui.tsx` gone; panels on kit primitives;
  gates green; no v4-only classes (`grep "h-13\|var(--radius"` empty).
- **Rollback:** revert kit-add commit (deleted ui.tsx restored by revert).

### S5 — Workspace shell (DECISION GATE — coordinator approval required)
- **Scope if approved:** port `features/editor-ui/*` +
  `components/editor/*` (HomePage, EditorWorkspace, TopToolbar,
  ViewportHost, SchematicRoomPreview, panels, modals) behind
  `src/integration/mohUiAdapter.ts` (§5 mapping) + optional
  `engineSceneAdapter.ts` wiring `ViewportHost.roomSceneComponent` to the
  canonical (S1) `Viewport`. Moh store/data/contracts are **not** copied;
  components are edited to consume the adapter. `EditorPage` becomes the
  host; old ControlPanel retired only after parity checklist passes.
- **Depends:** S3+S4 (DS+primitives), S1 (engine), S2 (catalog thumbs).
- **Tests:** adapter round-trip unit tests (shape mapping both ways);
  schematic↔3D toggle; curtain/bathroom/inspector parity vs old panels;
  import/export JSON through validation gate; storage back-compat sample.
- **Acceptance:** feature-parity checklist signed; no moh store import
  (`grep "roomora_projects_v1" src` empty except adapter tests/fixtures).
- **Rollback:** shell lives behind EditorPage flag/route ⇒ disable flag;
  adapter+shell commits revert independently of S1–S4.

### S6 — Persistence v2, export parity, fonts (separate sub-decisions)
- **6a Multi-project:** design envelope v2 (`{version:2, projects:[...]}`,
  migration from v1 single + optional import of a moh
  `roomora_projects_v1` dump) — contract change via coordinator; tests for
  both migrations; ProjectsModal UI from S5 shell if present.
- **6b Export:** evaluate moh `utils/exportCanvas.ts` (011, +359) vs
  `canvasBridge`+`preserveDrawingBuffer`; adopt/merge only with PNG
  regression screenshots at 3 resolutions.
- **6c Fonts (optional):** local Vazirmatn woff2 from 012
  (`public/fonts/`) replacing CDN with `font-display: swap` + offline
  smoke; skip if CDN reliability acceptable.
- **Rollback:** v2 migration is forward-only ⇒ ship behind version check
  with v1 writer fallback retained one release; revert = keep reading v2,
  stop writing it (documented in migration code).

### S7 — Integration QA + canonical promotion (final merge)
- **Matrix:** presets (living/bedroom/bathroom) × lighting (6) × wall
  modes (3) × materials spot-checks; drag/gizmo/scale bounds; curtain
  open; bathroom zone; save→reload→restore; PNG export; mobile 390px;
  corrupt-storage recovery (Persian error + salvage).
- **Promotion:** coordinator merges accepted stage chain → `main`
  (fast-forward/cherry-pick sequence, never the unrelated branches);
  tag `roomora-canonical-v1`; update README/AGENT-REPORT; archive stage
  branches (do not delete agent branches).
- **Rollback (whole integration):** `main` pre-S7 tag remains the
  fallback; per-stage tags allow binary-search to last green stage.

## 7. Global file-transfer order (numbered)

1. S0 docs/tokens/contracts (013) → 2. S1 cherry-pick `d906528` (3 src) →
3. S2a copy `public/**` + scripts + asset docs from `d4869a5` →
4. S2b adapter overrides + GLB loader → 5. S3 chrome migration (ui.tsx →
Header → panels → ControlPanel → EditorPage → index.css → drop legacy
colours) → 6. S4 kit copy+port (15 files) → migrate ui.tsx consumers →
delete ui.tsx → 7. S5 adapter + shell (gate) → 8. S6a/S6b/S6c →
9. S7 QA → promotion. Steps 5 and 3–4 are independent; 6 needs 5; 7 needs all.

## 8. Risks & open decisions for the coordinator

- **R-A Tailwind v4 vs v3:** plan stays on v3 (§0.2). Alternative (upgrade
  main to v4) touches build config + every class — not recommended.
- **R-B zustand 4.5 vs 5 / React 19:** staying avoids R3F 8→9 rewrite of
  the S1 engine; moh/yousef code is adapted, not compiled as-is.
- **R-C Storage keys:** never run canonical + moh builds on the same
  origin during S5/S6 tests (different keys, same app name invites
  confusion in manual testing).
- **R-D CC-BY wardrobe:** attribution is a hard acceptance item (S2/S5
  credits surface), not optional polish.
- **R-E Schematic preview:** moh's 2D preview is attractive but is a
  second renderer to maintain; S5 gate must decide keep/drop explicitly.
- **R-F Dimension limits:** canonical 9 m max vs moh 12 m — adapter clamps
  with a Persian warning on import (existing validation path).

## Appendix A — Stage gate checklist (copy into every stage PR)

- [ ] `npm test` · `npm run typecheck` · `npm run lint` · `npm run build`
- [ ] Browser smoke (preset load, drag, material change, reload, PNG)
- [ ] Diff limited to the stage's declared file set
- [ ] No legacy dark/brand classes left in migrated files (S3+)
- [ ] Licence files + attributions intact (S2+)
- [ ] Rollback instruction tested or at least dry-run (`git revert` path)
- [ ] Docs updated (ARCHITECTURE/SHARED-CONTRACTS/TASKS/AGENT-REPORT)

## Appendix B — Verification performed in Task 013

- Remote inventory re-fetched (tips above); per-branch tree-hash diffs
  computed; 009+010 merge-tree simulation = 0 conflicts.
- `npm test` (18 incl. new DS token tests) · typecheck · lint (1 known
  warning) · build — see AGENT-REPORT Task 013 update.
- **No merges, no `main` changes, no agent code deleted.**
