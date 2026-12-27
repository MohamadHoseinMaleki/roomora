# TASK 029 — Architecture & Store Audit Report

**Branch:** `feature/mhm/task-029-architecture-store-audit` (from TASK028 `da42930`)
**Mode:** read-only audit — **no code changed** (this report is the only file added), no merge.
**Method:** full read of the store composition, slices, v1/v2 persistence,
validation, contracts, ProjectsModal/TopToolbar/ExportModal/EditorWorkspace
wiring, and the engine seams (SceneCanvas gizmo/drag, `useEngineConnected`),
plus a baseline test run on this branch: **110/110 green**.
All line numbers refer to trees at `da42930`.

## Executive summary

| Severity | Count | IDs |
|---|---|---|
| Critical | 1 | C1 |
| High | 1 | H1 |
| Medium | 5 | M1–M5 |
| Low | 12 | L1–L12 |

The Commit-A safety core (backup-before-overwrite with byte-identical
re-read, `readKey` read≠absent, quarantine, verified migration,
future-version byte refusal) is sound and well tested. The structural
weaknesses cluster one layer up, in **how the in-memory library cache, the
Zustand active-project copy, and durable storage are kept in agreement**
around operations — optimistic cache mutation (H1), no cross-tab
invalidation (C1), and an unflushed debounce window (M1) — plus silent
load-time salvage (M2) and a few unguarded name/read-only paths (M3, M4).

---

## Critical

### C1 — Cross-tab whole-library clobber (silent multi-tab data loss)
- **Where:** `src/store/persistence/projectLibrary.ts:125, 436-437` (cache loaded once, returned forever), `:535-553` (`saveActiveProject` writes the whole cached `projects` array), `:565-646` (all ops rewrite the whole envelope from cache). No `storage` event listener or `BroadcastChannel` anywhere in `src/` (grep: zero hits).
- **Repro:** Open the app in tabs A and B (both cache `[P1]`). In A create P2 (storage now `[P1,P2]`, backup=`[P1]`). In B drag a furniture item → autosave writes B's stale whole library `[P1']` — **P2 disappears from storage**. Symmetrically, A's next save resurrects P2 but reverts B's edit to P1. Last-writer-wins at *library* granularity, silently; the displaced version survives only in `.backup`/quarantine keys no UI can read.
- **Impact:** silent loss of projects/edits whenever the editor is open in two tabs (a plausible user habit).
- **Fix proposal:** `window.addEventListener('storage', …)` on `LIBRARY_KEY`: on external change, reload cache and either (a) adopt it when the tab is clean, or (b) surface a "changed in another tab" conflict banner when the tab has unsaved edits (never blind-overwrite). PM must choose the conflict policy.
- **Dependency:** PM policy decision (merge vs warn-and-reload); persistence owner. Sequenced after H1 (cache commit discipline first).

## High

### H1 — Optimistic cache mutation without rollback; write results ignored or half-honored
- **Where:** `projectLibrary.ts:543` (`saveActiveProject`: `cache = next` *before* `writeLibrary`), `:568-572` (create: cache updated, `writeLibrary` result discarded, project returned as success), `:581-582` (open: same), `:613-614` (duplicate: same), `:625-626` (rename: cache mutated, then write result returned), `:644-645` (delete: cache mutated, then write result returned). Slice layer: `projectSlice.ts:97-108` — `createProject`/`openProject` return `void` (contract `contracts.ts:258-259`), `duplicateProject` returns `!== null` (write failure invisible). Modal flashes success on those paths (`ProjectsModal.tsx:118-135`).
- **Repro:** Make storage writes fail (fill the localStorage quota, or an adapter whose `set` throws). (a) Create/duplicate a project → success flash / new active project, but reload loses it (phantom). (b) Delete the active project → slice correctly refuses to switch (`projectSlice.ts:110-121`), yet the cache has already removed it: the modal list hides it, the editor still shows it, reload resurrects it — Zustand, cache and storage all disagree. (c) Rename → error flash *does* appear, but the cached (modal) name already changed; reload reverts it. (d) Open → switch not persisted; reload boots the previous project.
- **Impact:** under exactly the conditions the status banner warns about (quota/full/unreadable), the UI presents operations as applied that durable storage rejected; divergence is silent until reload.
- **Fix proposal:** compute `next` → `writeLibrary(next)` → commit `cache = next` only on success (or snapshot-and-rollback). Propagate booleans: `createLibraryProject`/`openLibraryProject`/`duplicateLibraryProject` return write status; `createProject`/`openProject` need a feedback channel — **contract change, needs PM approval** per canons. Add per-op failure-injection tests (failing adapter) asserting cache/storage/Zustand agreement.
- **Dependency:** PM approval for the additive contract change; persistence owner (library) + UI agent (ProjectsModal create/open feedback, currently silent-close at `ProjectsModal.tsx:118-126`).

## Medium

### M1 — Pending autosave is not flushed before open/create/duplicate/import
- **Where:** debounce 200 ms, reset-per-edit: `projectStorage.ts:26, 246-250`; flush reads *current* `store.getState().project` (`:238-244`). Library actions switch/replace active without flushing first: `projectSlice.ts:97-108`, import path `ProjectsModal.tsx:103-104`. Duplicate-of-active copies the *cache* entry (`projectLibrary.ts:591-593`).
- **Repro (deterministic via store API/fake timers):** edit furniture → within 200 ms `openProject(other)`/`createProject()`/`duplicateProject(activeId)`/import → the pending flush later saves the *new* active project; the previous project's latest edits are in neither Zustand (replaced) nor cache (stale). Human window is narrow (modal round-trips usually exceed 200 ms, and tab-hide/close flushes cover those paths), but the modal's own promise is unconditional: «پروژه قبلی را حذف نمی‌کند» (`ProjectsModal.tsx:171`) — the *latest edits* to it can still be lost.
- **Fix:** export a `flushPendingSave()` from the persistence attachment (cancel timer + save current) and call it at the start of every library action / import; also fixes L7. Test with fake timers (edit → open → advance → assert previous entry kept the edit).
- **Dependency:** store/persistence owner; no UI change. Combine with L7 fix.

### M2 — Load-time salvage silently drops data; warnings discarded; recovery window is one save deep
- **Where:** `validation.ts:100-183` (salvage design: unknown enum→default `:51-62`, bad item→dropped `:74-98,156-164`, clamps `:111-122,141,171`); every persistence caller ignores `result.warnings`: `projectLibrary.ts:197-213` (entries filtered, no notice), only *total* failure quarantines (`:458-461`); `projectStorage.ts:181-187`. Backup rotation then erases the evidence: save #1 backs up the pre-salvage payload (`projectLibrary.ts:280-301`), save #2 overwrites the backup with the already-salvaged payload.
- **Repro:** craft a stored library where one project has an unknown furniture type / material id (e.g. written by a newer build) → boot loads, that item/project section is gone with no notice anywhere; make any edit + one more save → the dropped data is unrecoverable from backup/quarantine too. (Import is the honest exception: `ProjectsModal.tsx:106-111` surfaces a warning *count*.)
- **Fix:** when salvage drops anything, (a) surface it via StorageStatus (extend the `pendingCorruptionNotice` pattern `:137-143,332-342`, count + affected section), and (b) quarantine the original payload bytes whenever entries/items were dropped, not only on total failure.
- **Dependency:** PM UX decision (banner vs modal notice); persistence owner.

### M3 — Future-version read-only session still offers phantom library operations
- **Where:** core refusal is correct (`projectLibrary.ts:261-265,463-471`: bytes untouched, saves rejected), but the session boots from backup/v1 into a writable-looking cache (`:467-471`), and create/duplicate mutate that cache while their writes are refused (`:565-616`, see H1) — the modal lists projects that can never persist this session; delete additionally desyncs (H1 pattern). Affordances stay enabled (`ProjectsModal.tsx:250-291`).
- **Repro:** store a `version:3` payload under `roomora-projects-v2` → boot (backup/default used, error banner shown) → create/duplicate/delete "succeed" in-session → reload reverts everything.
- **Fix:** gate create/duplicate/delete/rename when `readOnlyFutureVersion` (return false/null before touching cache, honest flashes); optionally expose the flag to disable the buttons. Depends on H1's feedback propagation.
- **Dependency:** persistence owner + UI agent (disabled states).

### M4 — Blank header name silently becomes the default preset name on reload
- **Where:** header input commits every keystroke unguarded: `TopToolbar.tsx:109-112` → `projectSlice.ts:45-46` (`setName` accepts `''`/whitespace); the modal/slice rename paths refuse empty (`projectSlice.ts:123-125`, `projectLibrary.ts:620-621`) — inconsistent. On load, blank names are replaced by the *default project's* name: `validation.ts:169` → «پذیرایی رومورا» (every save persists `''` until then).
- **Repro:** clear the project-name field in the header → session shows placeholder/«پروژه بدون نام» in the modal (`ProjectsModal.tsx:238`) → reload → the project is renamed to the default preset name, losing the user's name without any message.
- **Fix:** unify validation at the slice: `setName` trims and refuses/clamps empty (or header commits on blur and restores the previous name); keep per-keystroke editing UX without persisting transient empty. Also trim in `setName` (today trailing spaces persist; `validation.ts:169` keeps the untrimmed string).
- **Dependency:** UI agent (TopToolbar commit-on-blur) + store owner.

### M5 — `migrationUnverified` session: multi-project cache vs v1-only durability
- **Where:** `projectLibrary.ts:544-551` (autosave writes only the active project via the v1 envelope while `cache` holds the full library), `:565-616` (create/duplicate still mutate cache; their `writeLibrary` calls are refused at `:267-270` and ignored, H1). Next boot re-migrates from the latest v1 snapshot (`:546-547` comment) — projects created in the unverified session exist only in the dead session's cache.
- **Repro:** force migration verification failure (adapter that alters bytes on write) → session works multi-project → reload: only the last-active project (via latest v1) comes back.
- **Impact:** bounded by the exotic trigger (real localStorage does not silently alter bytes), but the failure mode is again silent loss beyond the banner text.
- **Fix:** while `migrationUnverified`, refuse create/duplicate with the existing honest error (like M3 gating); keep rename/delete semantics explicit.
- **Dependency:** persistence owner; shares H1/M3 gating work.

## Low

### L1 — `updatedAt` semantics mismatch (ordering, summaries, tooltip)
`contracts.ts:217` promises every mutation refreshes `updatedAt`; `updateItem` deliberately doesn't (`furnitureSlice.ts:15-18,103-111`) — gizmo commits and Inspector sliders (`Inspector.tsx:90,99,113,144`) therefore don't bump it. Consequences: delete-active "most recently updated" activation (`projectLibrary.ts:641`) can pick a merely-renamed project over a just-dragged one; modal «ویرایش» dates go stale after drag-only edits (`projectLibrary.ts:508,522`); the header tooltip labels `project.updatedAt` as «آخرین ذخیره خودکار» (`TopToolbar.tsx:56,121-126`) although it is an *edit* timestamp (and not even that, for drags). **Fix:** bump at commit points (gizmo mouse-up, Inspector change-end) via a `touch`-ing commit path, and label the tooltip from `StorageStatus.lastSavedAt`. **Dependency:** engine + Inspector agents coordinate the commit seam.

### L2 — Autosave write amplification; unconditional write on tab-hide
Every `writeLibrary` re-reads the primary, fully re-normalizes the whole library for the trust check (`projectLibrary.ts:242-249` via `:280`), writes the backup, re-reads it byte-for-byte, then serializes/writes the whole envelope (`:282-307`) — roughly 2× payload writes + O(library) parse/normalize per debounced save (after each Inspector slider pause, `Inspector.tsx:90-144`). `visibilitychange→hidden` flushes even with nothing pending (`projectStorage.ts:252-254`), rotating the backup pointlessly. **Fix:** remember the last-verified payload hash/bytes in-module and skip re-validation when unchanged; flush on hide only when dirty. **Dependency:** persistence owner.

### L3 — Quarantine keys accumulate forever
`projectLibrary.ts:316-318` writes `roomora-projects-v2.corrupt-<ts>` per corrupt boot; the adapter's `keys()` (`:62,77,92`) is never called — no pruning. With primary+backup+quarantines, quota pressure (the H1 trigger) grows monotonically. **Fix:** prune to the newest N quarantine keys at boot (PM picks N). **Dependency:** PM policy; persistence owner.

### L4 — Recovery notice is cleared by the first successful autosave
`writeLibrary` success sets `lastError: null` (`projectLibrary.ts:303-307`); the corruption notice is re-asserted only at boot (`:332-342`). Any edit (or tab-hide flush) after a recovery boot clears the only user-visible trace before the user necessarily opens the projects modal. **Fix:** sticky notice field distinct from `lastError`, cleared on modal open/acknowledge. **Dependency:** PM UX decision.

### L5 — No id-uniqueness enforcement (project or furniture)
`validation.ts:90` keeps raw furniture ids; nothing dedupes furniture ids within a project or project ids within the library (`projectLibrary.ts:197-213`); `uid()` is `Math.random` 7-char + timestamp (`src/lib/utils.ts:3-5`), used unchecked at every generation site. Crafted/corrupt payloads with duplicate ids then misbehave chained: `saveActiveProject` replaces *all* matching entries (`:539-541`), `updateItem`/`removeItem` act on all matches (`furnitureSlice.ts:107-118`), and `deleteLibraryProject` filters by id (`:638`) so two same-id entries can both vanish — bypassing the never-empty invariant (`:637` counts entries, not distinct ids; `remaining` can become `[]` with a dangling `activeProjectId`). Trigger requires crafted storage/import data (UI import re-ids only on collision with existing ids, `ProjectsModal.tsx:101-102`). **Fix:** dedupe (regenerate) ids during normalize; assert distinct-count in delete guard; consider `crypto.randomUUID` with fallback. **Dependency:** persistence/validation owner.

### L6 — JSON import robustness: no size cap; storage envelopes not accepted
`ProjectsModal.tsx:85-96` reads the whole file with `file.text()` (no size limit — a huge file freezes the tab during parse) and only accepts bare projects: v1/v2 envelopes and backup payloads fail with the generic dimensions error (`validation.ts:104-106`). The app's own export round-trips fine (bare project: `ExportModal.tsx:75-76`, `ProjectsModal.tsx:81`), so this is a recovery/UX gap, not a round-trip break. **Fix:** size cap with honest error; unwrap via `unwrapStored`/`unwrapLibrary` when an envelope is detected. **Dependency:** UI + persistence owners.

### L7 — Manual save does not cancel the pending debounce; Ctrl+S failure is badge-only
`EditorWorkspace.tsx:104-112` and `ProjectsModal.tsx:72-78` call `saveActiveProject` directly; the armed 200 ms timer later writes again (extra backup rotation). Ctrl+S failure shows no flash (status badge only). **Fix:** route manual saves through the same `flushPendingSave()` proposed in M1 (cancels timer); flash errors in the workspace. **Dependency:** store owner + UI agent.

### L8 — Storage badge hidden below `lg`
`TopToolbar.tsx:119-120` (`hidden lg:inline-flex`): on tablet/mobile the header never shows «ذخیره موقت»/«خطای ذخیره»; the persistent=false explanation exists only inside the projects modal (`ProjectsModal.tsx:184-189`). **Fix:** compact icon state on small screens. **Dependency:** UI agent.

### L9 — Camera is not reframed on project switch
`openProject`/`createProject` (`projectSlice.ts:97-106`) swap content but never reset the view; reframing exists only as a manual toolbar button (`TopToolbar.tsx:175` → `useEngineConnected.ts:23-27`). Switching from a small bathroom to a large living room can leave the camera inside/too close to geometry until manually reset. **Fix:** on active-project change, call `resetEngineView()` (e.g. workspace effect keyed by `project.id` in 3D mode). **Dependency:** UI/engine agents.

### L10 — `setKind` leaves `bathroom.enabled` incoherent
`roomSlice.ts:33-43`: switching to a non-bathroom kind returns the bathroom object unchanged (possibly `enabled:true`), while `applyPreset` correctly disables it (`projectSlice.ts:60-63`). The persisted flag is thus inconsistent with `kind` (rendering is kind-gated, so impact is data hygiene only). Header mode switch uses `setKind` (`TopToolbar.tsx:69-72`). **Fix:** centralize the enabled rule in `setKind` like `applyPreset`. **Dependency:** store owner.

### L11 — `loadProject` silently substitutes a fresh default project on invalid input
`projectSlice.ts:69-74`: normalize failure → `createDefaultProject()` (new id, living preset) becomes the active content with no signal; the next autosave appends it as a new library entry (`projectLibrary.ts:535-542`). Today the only UI caller (import) pre-validates (`ProjectsModal.tsx:93-104`), so this is a dangerous-API footgun rather than a live path. **Fix:** refuse (keep current project) or return a status; long-term, deprecate in favor of the import-as-new flow. **Dependency:** store owner; import UI unaffected.

### L12 — Two independent storage adapters share one status surface
`projectStorage.ts:83` and `projectLibrary.ts:99` each probe `localStorage` and may independently fall back to memory; both writers overwrite the shared `status.persistent` (`projectStorage.ts:200`, `projectLibrary.ts:306`), so the badge reflects whichever wrote last if the adapters ever disagree. Test seams must swap both adapters or v1 reads (`projectLibrary.ts:349` via the *projectStorage* adapter) diverge from library writes. Production paths wrap the same `localStorage`, so impact is architectural. **Fix:** one shared keyed adapter module used by both. **Dependency:** persistence owner (refactor, no behavior change intended).

---

## Verified healthy (checked, no action)

- **Immutable updates:** `touch` spreads a new project object (`slices/shared.ts:15-17`); all slices replace sub-objects — the autosave reference check (`projectStorage.ts:246-247`) cannot miss a mutation, and Inspector layer-aliasing (`activeCopy`, shallow item refs) is safe because no setter mutates in place.
- **Selection hygiene:** every whole-project op clears `selectedId` (`projectSlice.ts:53,73,83,100,105,118`); `removeItem` clears its own selection (`furnitureSlice.ts:115`). No stale-selection rendering path found.
- **Backup discipline:** full validation (not bare parse) + byte-identical re-read before overwrite, abort preserves primary bytes, invalid previous payload never clobbers a healthy backup (`projectLibrary.ts:242-314`) — covered by tests (backup-write failure, recovery-without-clobber, content-invalid primary).
- **Read-failure ≠ absent:** `readKey` (`:226-234`) gates both save-abort (`:272-278`) and in-memory-only boot fallback (`:444-454`).
- **Migration:** verified, v1 left byte-identical, unverified gate routes to the v1 writer (`:378-408,544-551`) — the M5 concern is only the session-cache semantics around it.
- **Future-version core refusal:** stored bytes untouched, library saves rejected (`:261-265,463-471`) — M3 is about the *operations layer* above it.
- **Duplicate:** new project + furniture ids, source untouched, not activated (`:591-616`); schema-1 nested copies are safe today (all sub-object setters replace; `lighting` is a string id).
- **Delete guards, both layers:** library refuses unknown/last (`:634-637`); modal disables at ≤1 (`ProjectsModal.tsx:265`) with explicit confirmation; deleting active activates most-recent remaining (`:640-643`, subject to L1 ordering caveat).
- **Import honesty:** never replaces; fresh id on collision; salvage warnings surfaced with count (`ProjectsModal.tsx:98-111`).
- **JSON round-trip (same app):** bare-project export (`ExportModal.tsx:75-76`) re-imports through the same normalizer.
- **Engine sync shape:** gizmo/body drags are local-only during the gesture with a single commit on release (`SceneCanvas.tsx:216-248,266-295`); Inspector, schematic preview and 3D all read the one store `project` — sync is structural, no parallel copies in the scene layer. No direct `localStorage` access outside the two adapters; test seams unused in production.

## Test coverage map & gaps

Baseline on this branch: **110/110** (`projectLibrary` 23 incl. Task 024
regressions; `projectLibraryActions` 13; v1 `persistence`; store/validation/
clamp suites). Gaps that map to findings above: no failure-injection tests at
the *action* level (H1/M3/M5), no cross-tab test possible without C1's
listener (C1), no debounce-window integration test edit→switch (M1), no
blank-header-name reload test (M4), no duplicate-id normalization test (L5),
no warning-surfacing assertion on load (M2 — the salvage-drop behavior itself
is pinned by 'drops individual corrupt entries…' in `projectLibrary.test.ts`).

## Recommended remediation order (for PM sequencing)

1. **H1** — write-then-commit cache + boolean propagation (needs the one
   contract decision). Unblocks honest UI everywhere.
2. **C1** — cross-tab policy + `storage`-event invalidation (PM policy choice).
3. **M1 + L7** — single `flushPendingSave()` seam (small, store-internal).
4. **M4** — unify name validation (header commit semantics).
5. **M2 / M3 / M5** — surfacing + op gating (PM UX choices; build on 1).
6. **L-batch** — opportunistic (L1 commit-time `updatedAt` needs engine/UI
   coordination; L2/L3/L12 are persistence-internal refactors).

⏸ **STOP** — audit only; no code changed, no merge. Awaiting PM sequencing.
