# TASK 024 — Commit A Report: S6 Storage Core (v2 library)

**Branch:** `feature/mhm/task-024-s6-storage-core` (from TASK023 audit `c158a65`)
**Decisions applied (PM-approved D1–D6 as recommended in TASK-023 doc):**
D1 new key `roomora-projects-v2` + v1 key untouched · D2 default-preset
template for new projects · D3 duplicate regenerates furniture ids ·
D4 moh import deferred · D5 quota-honesty only (no cap) · D6 v1 key never
deleted in S6.

**Scope honored:** storage core only. No library UI, no PNG work, no moh
import, no contract/`DesignProject` change, no store-interface change.
Existing single-project behaviour is preserved via the active-project path.

## What changed (file-by-file)

| File | Change |
|---|---|
| `src/store/persistence/projectLibrary.ts` | **New.** v2 envelope `{version:2, savedAt, activeProjectId, projects:[DesignProject]}` on key `roomora-projects-v2`; keyed storage adapter (+test seam); load fallback chain v2 → `.backup` → v1 migration → default; verified non-destructive migration (re-read + normalise + id/name check, v1 byte-identical); backup-before-overwrite on every write; corruption quarantine to `roomora-projects-v2.corrupt-<ts>` (never overwritten); future-version (>2) read-only refusal (saves rejected, bytes untouched); module-level CRUD: `createLibraryProject` (D2 template, activates), `openLibraryProject`, `duplicateLibraryProject` (D3: new id, « (کپی)», fresh timestamps + furniture ids, not activated), `renameLibraryProject`, `deleteLibraryProject` (guards: never deletes the last project; deleting active activates most-recently-updated); `getProjectSummaries` derived metadata; status reported through the existing shared `StorageStatus`. |
| `src/store/persistence/projectStorage.ts` | Additive only: export `reportStorageStatus` (shared status seam); `attachProjectPersistence` gains optional `saver` (defaults to the v1 writer — back-compatible). |
| `src/store/useRoomoraStore.ts` | Boot now via `loadActiveProject()` (transparent migration); autosave saver = `saveActiveProject`. Public store surface unchanged. |
| `src/components/workspace/EditorWorkspace.tsx` | Ctrl/Cmd+S now forces a v2 library save (`saveActiveProject`) — storage wiring only, no UI change. |
| `src/components/workspace/modals/ProjectsModal.tsx` | «ذخیره فوری» now writes via `saveActiveProject`. No UI/library features added. |
| `src/store/__tests__/projectLibrary.test.ts` | **New.** 17 tests (see below). |
| `docs/TASK-024-REPORT.md`, `docs/task-024-assets/*` | This report + browser evidence. |

Deliberately untouched: `src/shared/contracts.ts`, `src/store/types.ts`,
`src/store/validation.ts`, all slices, `SceneCanvas`/engine, Inspector,
PNG export, moh adapter.

## Behaviour notes (Commit A, pre-library-UI)

- First run under v2 with an existing v1 save: migrates once, verifies, and
  the v1 key stays byte-identical forever after (rollback snapshot).
- Autosave (debounced 200ms, flush on hide/unload — unchanged machinery) now
  writes the v2 envelope; before each overwrite the previous payload is
  copied to `roomora-projects-v2.backup` when it still parses.
- Import-via-`loadProject` with a foreign project id: `saveActiveProject`
  appends it as a new active library entry instead of overwriting (safer;
  library UI in Commit B will surface this properly).
- Corruption: bad v2 payload → quarantined verbatim, fallback chain engaged,
  Persian recovery banner in ProjectsModal (found + fixed during QA: the
  successful fallback write initially cleared the notice — now re-asserted
  by `finishLoad`, with a regression test).
- Future schema: boot falls back in memory, saves return `false` with a
  status error, stored bytes untouched.

## Tests (17 new, all in projectLibrary.test.ts)

- Migration: v1 envelope (v1 byte-identical, v2 verified) · legacy raw v1 ·
  fresh-start writes nothing until first save.
- Refresh recovery: save → cache reset (restart sim) → identical restore.
- Independence: create/open/rename/save across projects; unknown-id append
  (import path) preserves existing entries; summaries derive correctly.
- Duplicate: new project id, « (کپی)» name, furniture ids regenerated,
  source untouched, copy not activated.
- Delete guards: last project undeletable; deleting active activates
  most-recently-updated; deleting inactive keeps active; unknown id refused.
- Corruption: quarantine + backup fallback · quarantine + v1 migration ·
  all-corrupt → default · per-entry salvage (bad entries dropped).
- Future version: read-only refusal, bytes untouched, saves rejected.
- Backup rotation: previous good payload preserved before overwrite.

## Gates

- `npm run typecheck` ✅
- `npm test` — **71/71** (54 baseline + 17 new) ✅
- `npm run lint` — 0 errors, 1 accepted pre-existing warning ✅
- `npm run build` ✅ (pre-existing chunk-size advice only)

## Browser evidence (`docs/task-024-assets/`)

1. `01-after-migration-desktop.png` — v1-seeded context: migrated to v2
   (header shows migrated project), rename autosaved to v2, `.backup`
   holds the migrated state, v1 byte-identical, reload recovers v2 name.
   0 page errors.
2. `02-corrupt-quarantine-desktop.png` — corrupt v2 seeded: payload
   quarantined verbatim (`roomora-projects-v2.corrupt-<ts>`), v1 fallback
   loaded, Persian recovery banner visible in ProjectsModal. 0 page errors.
3. `03-mobile-boot.png` — mobile boot regression smoke. 0 page errors.
   (Fresh-context parity: nothing is written until the first change, same
   as v1 behaviour.)

## Honest limits / deferred to Commit B+

- Library CRUD exists at module level only — no store actions, no list UI
  yet (by PM instruction). The store's active project is the sole runtime
  project until Commit B wires `open/create/duplicate/delete` actions.
- Two-tab last-writer-wins semantics unchanged (noted in TASK-023 §4.6).
- Quarantine keys accumulate (one per corrupt boot); cleanup UI is out of
  scope — they are small and forensic by design.
- Header «ذخیره خودکار» badge honesty fix (TASK-023 R10) rides with the
  Commit B UI work, per the approved plan.

⏸ **STOP** — Commit A complete, pushed, awaiting PM review/approval before
Commit B (library actions + ProjectsModal UI). No merge to `main`.
