# TASK 033 — Final MVP Storage Reliability Report

**Branch:** `feature/mhm/task-033-storage-final` (from TASK028 `da42930`)
**Scope honored:** Store + Persistence + their tests only (+ the Store
contract signatures in `contracts.ts`). **No UI files changed.** No merge/PR.
Fixes audit findings H1, M1, C1 from `docs/TASK-029-AUDIT-REPORT.md`.

## What changed

### H1 — write-then-commit everywhere (`projectLibrary.ts`, `projectSlice.ts`)
Every library operation now builds the *next* library state, calls
`writeLibrary`, and only replaces the in-memory cache **after** success:
`createLibraryProject`/`openLibraryProject`/`duplicateLibraryProject`
return `null` on failure; `renameLibraryProject`/`deleteLibraryProject`/
`saveActiveProject` return `false` with cache untouched. At the store seam
(`projectSlice.ts`), `createProject`/`openProject` now return `boolean`
(contract updated in `contracts.ts`), rename-of-active is persist-first
(save the renamed copy; Zustand adopts the name only on success), and
duplicate/delete propagate the real result. A failed write therefore
leaves cache, Zustand and LocalStorage mutually consistent, and no
operation can report success the storage layer rejected. (M3's phantom
ops shrink correspondingly: in read-only future-version sessions these
operations now honestly return `false`/`null` instead of mutating cache.)

### M1 — flush-before-switch + manual-save timer cancel (`projectStorage.ts`)
The autosave attachment now tracks a `dirty` flag and registers
`flushPendingProjectSave()` (synchronous flush of the pending project +
timer cancel). `openProject`/`createProject`/`duplicateProject`/
`deleteProject`/`renameProject` and `loadProject` (the import path) flush
first, so edits made <200 ms earlier are never stranded — and the cancelled
timer can never write the outgoing project into the incoming one. A
successful save through `saveActiveProject` (manual Ctrl+S / «ذخیره فوری»
included, without any UI change) calls `clearPendingProjectSave()`, cancelling
the armed debounce so the same project is not written twice.

### C1 — cross-tab guard, MVP-simple (`projectLibrary.ts`)
No merge. The exact primary payload bytes this tab last read/wrote are
fingerprinted (`lastKnownLibraryRaw`); `writeLibrary` re-reads the primary
(it already did for the backup step) and **refuses** when the bytes diverged
— another tab's newer library is never silently overwritten. A `storage`
event on `LIBRARY_KEY` raises the same conflict immediately. Both paths set
`hasExternalLibraryConflict() === true` and a visible Persian
`StorageStatus.lastError`
(«پروژه‌ها در تب دیگری تغییر کرده‌اند؛ … صفحه را تازه‌سازی کنید.»).
Recovery = reload (fresh boot re-reads storage). Verified in a real
two-tab browser run: tab A saved → tab B conflicted with that exact
message, B's save returned `false`, shared storage kept A's payload
byte-identical, A kept saving normally, 0 page errors.

## API for the moh/UI agent (exact signatures)

Store contract (`src/shared/contracts.ts`, `RoomoraStore`):
- `createProject(): boolean` — **changed** (was `void`)
- `openProject(id: string): boolean` — **changed** (was `void`)
- `duplicateProject(id): boolean`, `deleteProject(id): boolean`,
  `renameProject(id, name): boolean` — signatures unchanged, now honest
- `false` = persistence failed or cross-tab conflict; **nothing changed**
  (store, cache, storage). Reason is already in `StorageStatus.lastError`
  (existing `useSyncExternalStore(subscribeStorageStatus, …)` surface).

Persistence module (`projectLibrary.ts`): `createLibraryProject()`,
`openLibraryProject(id)`, `duplicateLibraryProject(id)` now return
`DesignProject | null` (`null` = write failed); new
`hasExternalLibraryConflict(): boolean` — when true, show a persistent
warning with a reload button (`location.reload()`); op buttons may stay
enabled (they return `false` honestly) or be disabled at the agent's
discretion. `flushPendingProjectSave(): boolean` (`projectStorage.ts`) is
store-internal; UI does not need it.

Minimal UI wiring still pending on the moh agent (not done here, per
ownership): `ProjectsModal.handleCreate/handleOpen` should branch on the
returned boolean (stay open + error flash on `false`) instead of closing
unconditionally. Duplicate/delete/rename flashes already consume the
booleans and became honest automatically.

## Tests (117/117, +7 new)

- Library write-failure suite: create/duplicate/open/rename/delete/save all
  leave cache `activeProjectId`/entries and stored bytes byte-identical,
  with `StorageStatus.lastError` set.
- Cross-tab: external write → save refused, newer bytes intact, reload
  adopts them; `storage`-event path raises the same conflict.
- Store seam: edit → open-before-debounce flushes synchronously (fake
  timers, no post-switch stale write); manual save cancels the timer (no
  second primary write); failed create/rename return `false` with store
  untouched.
- Existing 110 tests stay green (test-harness fresh-boot hygiene updated
  where tests previously relied on the old discard-on-open behavior).

Gates: `npm run typecheck` ✅ · `npm test` **117/117** ✅ ·
`npm run lint` 0 errors (1 accepted pre-existing warning) ✅ ·
`npm run build` ✅. Browser QA: real two-tab run as described above.

## Remaining limitations (out of scope, unchanged)

- No auto-merge across tabs: conflict blocks saves until reload (by MVP
  design). In `migrationUnverified` (v1 fallback) mode the v2 fingerprint
  covers detection via storage events/previously-flagged conflicts; a
  v1-only external change in that exotic mode is not fingerprinted.
- Audit M2 (silent salvage surfacing), M4 (blank header name), M5 and the
  L-items are untouched — separate tasks if prioritized.
- Autosave failure still leaves edits in Zustand only (session state);
  cache now never runs ahead of storage, and `StorageStatus` shows the error.

⏸ **STOP** — pushed on the independent branch; no PR, no merge.
