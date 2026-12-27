# TASK 025 — Commit B Report: S6 Library Store Actions + ProjectsModal UI

**Branch:** `feature/mhm/task-025-s6-library-ui` (from approved TASK024 tip `5bd08ee`)
**Scope honored:** multi-project CRUD wired Store ↔ `projectLibrary` ↔
ProjectsModal only. Commit A persistence core (`projectLibrary.ts`,
`projectStorage.ts`) is **byte-unchanged** by this commit; its migration /
backup / recovery tests stay green. No PNG work, no new JSON features
(the pre-existing S5 JSON export/import buttons are retained; import now
registers as a new library entry instead of replacing anything — see
below). No merge to `main`.

## Design (per approved TASK-023 §4.4/§5, decisions D1–D6)

- `state.project` always mirrors the ACTIVE library entry.
- `createProject` / `openProject` switch the active entry — the previous
  project stays saved in the library (non-destructive by construction).
- `deleteProject` goes through the library guard (last project refused)
  plus a UI ConfirmDialog naming the project; deleting the active project
  activates the most recently updated remaining one (store follows).
- `renameProject`: active project renames via `setName` (header input
  stays in sync); inactive renames go straight to the library. Empty
  names are refused on both paths.
- Storage failures surface twice: the shared `StorageStatus` banner in
  the modal (autosave state / `lastError`) and per-operation flash
  messages; the header autosave badge now reflects real status
  («ذخیره خودکار» / «خطای ذخیره» / «ذخیره موقت») instead of an
  unconditional success pill (TASK-023 risk R10, scheduled for Commit B).

## File-by-file changes

| File | Change |
|---|---|
| `src/shared/contracts.ts` | Additive only: five library actions on `RoomoraStore` (`openProject`, `createProject`, `duplicateProject`, `deleteProject`, `renameProject`). `DesignProject` untouched. |
| `src/store/slices/projectSlice.ts` | Implement the five actions delegating to `projectLibrary` (copies into the store; selection cleared on switch/create/delete-active). `resetProject` now resets the active project's content **in place** (same id/createdAt/name slot) — otherwise the new library saver would append a fresh entry on every reset and pollute the library. |
| `src/components/workspace/modals/ProjectsModal.tsx` | Rewritten as the library manager: project rows (name, dims, furniture count, faDate of last edit, «پروژه فعال» badge, «باز کردن» on inactive rows), inline rename (Enter/Escape, empty refused), duplicate, delete (disabled on the last project + ConfirmDialog echoing name/count/ consequences), «پروژه جدید» (non-destructive, no confirm), retained ذخیره فوری / خروجی JSON / ورود پروژه. Import registers as a NEW entry (fresh id on collision) and becomes active; nothing existing is replaced. |
| `src/components/workspace/modals/ConfirmDialog.tsx` | One-line fix: stop passing `description` to Modal (it was rendered twice — subtitle + body). Affects all confirm dialogs (delete + reset), verified in browser. |
| `src/components/workspace/EditorWorkspace.tsx` | Removed the obsolete destructive «پروژه جدید» confirm flow (`requestNewProject` + prop) — creation is non-destructive now and lives in the modal. Reset-design flow untouched. |
| `src/components/workspace/TopToolbar.tsx` | Autosave badge reflects `StorageStatus` (persistent/lastError) with the error as tooltip. |
| `src/store/__tests__/projectLibraryActions.test.ts` | **New.** 13 store-integration tests: create/open/duplicate/rename/delete semantics, restart durability, reset-in-place. |
| `src/components/workspace/__tests__/ProjectsModal.test.tsx` | **New.** 3 jsdom component tests: list+badges, duplicate action, last-project delete guard. |
| `docs/TASK-025-REPORT.md`, `docs/task-025-assets/*` | This report + browser evidence. |

Deliberately untouched: `projectLibrary.ts`, `projectStorage.ts`,
`validation.ts`, engine/SceneCanvas, Inspector, ExportModal/PNG, moh adapter.

## Tests

- New: 13 store-integration + 3 modal component tests.
- Commit A suites (migration, backup, quarantine, read-error, future
  version) unchanged and green.
- Full suite: **93/93** (77 previous + 16 new) ✅
- `npm run typecheck` ✅ · `npm run lint` — 0 errors, 1 accepted
  pre-existing warning ✅ · `npm run build` ✅

## Browser evidence (`docs/task-025-assets/`, 0 page errors throughout)

Desktop flow (v1-seeded context, migration on boot):
1. `01-modal-one-project.png` — library lists the migrated project; delete disabled (last-project guard).
2. `02-modal-two-projects.png` — after «پروژه جدید»: two rows, active badged, previous project preserved.
3. `03-after-duplicate.png` — copy row added (« (کپی)»), active unchanged.
4. `04-delete-confirm.png` — delete confirmation echoes project name/count and irreversibility.
5. `05-last-project-guard.png` — after deleting down to one project, guard state.
6. `06-storage-error-banner.png` — simulated v2 write failure at migration: projects modal shows the migration notice («ذخیره روی مسیر امن قبلی (v1)») — storage errors are user-visible, not silent.

Numeric trail (localStorage envelope): migration 1 project → create = 2 →
rename inactive → duplicate = 3 → open renamed (header switches) → delete
copy = 2 → delete active = 1 (most-recent activated) → reload persists.
Mobile (`07-mobile-modal.png`, 390×844): modal fits, single-project guard
visible, create works.

## Honest limits

- Import collision handling assigns a fresh id but keeps the imported
  name; two identically-named projects can exist (distinguished by
  dims/date in the row meta). Full JSON UX belongs to its own later stage.
- Header badge is desktop-only (as before, `hidden lg:inline-flex`);
  mobile users see status inside the projects modal.
- Delete has no undo (confirm dialog is the guard, per design); an
  exported JSON remains the manual recovery path.

⏸ **STOP** — Commit B complete, pushed, awaiting PM approval before the
next stage. No merge to `main`.
