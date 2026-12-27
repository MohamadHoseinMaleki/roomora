# TASK 023 — S6 Audit & Storage Architecture Design (DESIGN ONLY)

**Base:** `feature/mhm/task-022-inspector-overlap-fix` @ `c74d804`
**Branch:** `feature/mhm/task-023-s6-storage-audit`
**Status:** ⛔ Audit + design only. **No code, contract, persistence-key or
migration changes were made.** Implementation waits for explicit PM approval
of §7 decisions. TASK020/021/022 untouched; no merge.

Canonical stack preserved throughout this proposal: sliced Zustand store,
central `normalizeProject` validation, persistence key `roomora-project-v1`,
canonical contracts (`DesignProject` etc.). The moh key `roomora_projects_v1`
is **not** adopted; moh-format import is assessed as an optional file-only
adapter (§4.4).

---

## 1. Audit — current state (code + real-browser evidence)

Browser audit run against the running app (desktop 1440×900, tablet
1024×768, mobile 390×844; evidence in `docs/task-023-assets/`).

### 1.1 Automatic saving — ✅ exists, single project

- `attachProjectPersistence` (`src/store/persistence/projectStorage.ts:207`)
  subscribes to the store; any `project` reference change schedules a
  debounced (200ms) write of the v1 envelope; pending writes flush on
  `beforeunload` and on `visibilitychange→hidden`.
- Manual force-save: Ctrl/Cmd+S (`EditorWorkspace.tsx:104`) and «ذخیره فوری»
  in ProjectsModal → `saveStoredProject`.
- Status surface: `StorageStatus {persistent, lastSavedAt, lastError}` via
  `useSyncExternalStore`; shown honestly in ProjectsModal (autosave active /
  storage-unavailable warning / last error banner).
- If `localStorage` is unavailable (private mode/SSR), a probe fails over to
  an in-memory adapter (`persistent=false`) — changes survive only the
  session; the modal tells the user to export JSON.
- Browser proof: renaming the project in the header wrote
  `{version:1, savedAt, project}` under `roomora-project-v1` within ~1.2s
  (asset `05-export-sample.json` shows the project payload shape).

Minor honesty gap: the header «ذخیره خودکار» badge (`TopToolbar.tsx:116`) is
an unconditional success badge — it does not reflect `lastError` or
non-persistent storage. The modal is the honest surface today (risk R10).

### 1.2 Recovery after Refresh / browser close — ✅ works

- Boot: `loadInitialProject()` → `loadStoredProject()` → `unwrapStored`
  (accepts the v1 envelope **and** legacy pre-envelope raw project JSON) →
  `normalizeProject`.
- Browser proof: after rename + `page.reload()`, the restored header name
  was identical («ممیزی S6» in the audit session); 0 page errors.
- Future-schema guard: stored `version > SCHEMA_VERSION` is refused with a
  Persian error and falls back to a default project (unit-tested).

### 1.3 Multi-project management — ❌ does not exist (by design until S6)

Exactly one canonical key exists in storage (browser proof: only
`roomora-project-v1`). ProjectsModal states this honestly:
«مدیریت چند پروژه در به‌روزرسانی بعدی اضافه می‌شود». No project list, no
`projects[]` anywhere in canonical code.

### 1.4 Create / rename / copy / delete — partial, destructive semantics

| Operation | Today | Evidence |
|---|---|---|
| Rename | ✅ header input → `setName` → autosaved; also touches `updatedAt` | `TopToolbar.tsx:105`, `projectSlice.setName` |
| New project | ⚠️ `resetProject()` behind ConfirmDialog: replaces the active project with a fresh default-preset project and **overwrites the autosave**; dialog warns to export JSON first | `EditorWorkspace.tsx:162-176` |
| Copy/duplicate project | ❌ none (duplicate exists only per furniture item) | — |
| Delete project | ❌ none (reset is the only way back, and it is also destructive) | — |
| Switch projects | ❌ none; `loadProject` replaces the active project in memory and autosave immediately overwrites storage | `projectSlice.loadProject` |

### 1.5 PNG export — ✅ works, resolution = viewport size (see §3)

`exportCanvasPNG` (`src/scene/canvasBridge.ts`) captures the WebGL canvas
(`preserveDrawingBuffer:true`, `dpr [1,2]`, `SceneCanvas.tsx:488-491`) via
`toBlob('image/png')`. Available only in 3D mode; ExportModal disables the
button with an explanation in schematic mode (honest availability via
`useEngineConnected`). Measured in the audit (§3.2).

### 1.6 Import / Export JSON — ✅ works, bare payload, overwrite semantics

- Export: downloads the **bare** `DesignProject` as `roomora-<id>.json`
  (no envelope, no `schema`/`exportedAt` marker — audit file
  `05-export-sample.json`). Wired identically in ProjectsModal and
  ExportModal.
- Import: file → `safeJsonParse` → `normalizeProject` (central gate) →
  `loadProject`; warnings are surfaced («N بخش نیازمند اصلاح بود…»).
  **But** import silently replaces the active project and autosave
  overwrites the stored copy — no confirm, no backup (risk R5).
- No file-size guard before `JSON.parse` (a huge file would tax the tab).

### 1.7 Corrupt / incompatible data — ✅ safe fallback, one recovery gap

- `normalizeProject` never throws: unknown enums/colours → defaults,
  out-of-range numbers → clamped, invalid furniture items → dropped,
  fundamentally invalid input (non-object, missing `dimensions`) →
  `{ok:false, errors:[fa]}`.
- Storage load: corrupt JSON / invalid project / future version → default
  project loads, 0 page errors, Persian status error shown in ProjectsModal
  (browser-proven; assets `06-…png`, `07-…png`). The corrupt value itself is
  **not** deleted — it stays in storage until the next successful save.
- **Gap (found by audit):** there is no quarantine/backup copy. A truncated
  write (crash/quota mid-save) falls back to defaults, and the next
  autosave flush (change, tab hide, unload) overwrites the remains —
  silent, unrecoverable loss of the last good state. Also observed: a
  corrupt value written while the tab is open is overwritten by the
  `beforeunload` flush before the next load ever sees it (masking tests;
  benign for the user, but it means "corrupt in storage" is only observable
  across sessions).

### 1.8 Existing tests touching storage

`src/store/__tests__/persistence.test.ts` (4 tests: envelope round-trip,
legacy migration, corrupt + future-version refusal, clear),
`validation.test.ts`, `store.test.ts`, `furniture-clamp.test.ts` — suite
54/54 green at base `c74d804`.

---

## 2. What the other stacks do (evidence for §3–§4)

### 2.1 moh task-011 (`fddde7ec`) — multi-project reference implementation

- Key `roomora_projects_v1` holds a **bare JSON array** of
  `ProjectSnapshot[]` (no envelope/version); explicit save (not autosave of
  the active design; `isDirty` flag; undo history ×30 also exists there).
- Full CRUD by id: save/load/import (`importProjectJson` assigns a fresh
  id)/duplicate (« (کپی)» suffix)/delete — all persisted immediately.
- Snapshot shape differs fundamentally from canonical: 
  `dimensions {width,length,height}`, `materials{…colorId…}`,
  `curtain{colorId,openPercent}`, furniture
  `{catalogId,x,z,rotation(deg),scale,locked,instanceId}`,
  `updatedAt` ISO string, `editorMode`, `presetId`.
- Its JSON export wraps the snapshot:
  `{schema:'roomora.design.v1', exportedAt, projectName, editorMode,
  presetId, dimensions, materials, curtain, lighting, furniture, bathroom}`.
- Failure handling is silent in places (`persistProjects` swallows quota
  errors; corrupt storage → empty list, no message) — weaker than the
  canonical honest-status approach. **Features to port, code to leave.**

### 2.2 Agent 4 / Yousef task-012 (`d4869a5`) — visual reference stack

- PNG: `src/lib/exportBridge.ts` (16 lines) + `ExporterRegistrar` in his
  `Viewport.tsx`: explicit `gl.render(scene,camera)` then
  `gl.domElement.toDataURL('image/png')`; `preserveDrawingBuffer:true`
  also set. Unavailable → `null` → Header shows an honest error flash.
- Persistence: single-project `saveProject()` in his store (payload shape
  is his own contracts) — no multi-project; not a candidate source.

> Attribution note for the record: the file literally named
> `utils/exportCanvas.ts` lives on the **moh** task-011 branch; Agent 4's
> (Yousef) equivalent is `exportBridge.ts`. Both were evaluated in §3.

---

## 3. Phase 3 — PNG export comparison and recommendation

### 3.1 Method comparison

| Criterion | Canonical `canvasBridge` (current) | Yousef `exportBridge` + Registrar (012) | moh `exportCanvas.renderDesignSheetPng` (011) |
|---|---|---|---|
| What it captures | True 3D WebGL view | True 3D WebGL view | **2D top-down design sheet** drawn on a 2D canvas (plan, dims, materials, legend) — not the 3D scene |
| Resolution | Viewport CSS × dpr (≤2) | Same (viewport) | Fixed 1600×1000 |
| Aspect preserved | Yes (canvas aspect) | Yes | Sheet fixed 16:10; room letterboxed inside |
| Works without 3D mounted | ❌ (3D mode only, honest UI) | ❌ | ✅ (pure 2D from state) |
| Fresh-frame guarantee | Relies on `preserveDrawingBuffer` | Explicit `gl.render` before capture | n/a |
| Failure honesty | ⚠️ blob-null silently returns `true` (modal may claim success) | ✅ `null` → UI error | Throws → modal error state |
| Memory pattern | async `toBlob` (streaming) | sync `toDataURL` string | `toDataURL` string |
| Coupling | Canonical renderer only | His R3F store/globals | moh contracts+data throughout (658 lines) |
| Code size | 33 lines | 16 lines + registrar | 658 lines |

### 3.2 Measured canonical output (this audit, real downloads)

| Viewport | PNG size | Bytes | Errors |
|---|---|---|---|
| 1440×900 | 1024×800 | 383,237 | 0 |
| 1024×768 | 1024×668 | 295,204 | 0 |
| 390×844 (mobile) | 390×744 | 199,247 | 0 |

Assets `02-png-1440x900.png`, `03-png-1024x768.png`, `04-png-390x844.png`
(visually verified: clean 3D render, correct aspect). Finding: quality is
entirely viewport-bound — a mobile PNG is 390px wide, poor for sharing or
printing, while the scene itself renders crisply.

### 3.3 Recommendation (evidence-based)

1. **Keep canonical `canvasBridge` as the PNG method.** It is the only
   option that captures the actual 3D scene the user sees (PM criterion
   "سازگاری با صحنه سه‌بعدی"), it is proven error-free at 3 sizes, and the
   Yousef variant is the same technique — adopt only its two
   micro-improvements: (a) explicit render-before-capture, (b) honest
   failure propagation (fix the blob-null false-success).
2. **Enhance resolution deliberately:** optional 2×/3× capture via a
   temporary render-target/resize that restores renderer size & camera
   afterwards, preserving aspect. This fixes the mobile-quality finding
   without touching engine logic. (Implementation-stage work, gated.)
3. **Do not adopt moh `exportCanvas` as the PNG exporter.** It answers a
   different need (printable 2D sheet). It may return later as an optional
   «برگه طراحی» supplement, but only as a rewrite onto canonical shapes —
   not a copy — and it is **not** recommended for S6 scope.

---

## 4. Phase 2 — Proposed S6 storage architecture (for approval)

DesignProject, contracts, validation and the sliced store stay **unchanged**.
Only the persistence envelope and an additive project-library layer change.

### 4.1 Schema v2

```ts
// key: roomora-projects-v2  (see decision D1)
interface StoredLibraryV2 {
  version: 2;
  savedAt: number;
  activeProjectId: string;
  projects: DesignProject[];   // canonical payloads, untouched shapes
}
```

- Projects are stored as full canonical `DesignProject` objects;
  list metadata (name/dims/count/updatedAt) is **derived** from the payload
  at read time — one source of truth, no meta/payload divergence.
- Active project edits autosave by replacing `projects[activeIndex]`
  (same debounce/flush machinery as today); `project.updatedAt` (already
  stamped by `touch()`) is the single timestamp.
- Every write goes through the existing central gate on read:
  each stored project is re-normalised by `normalizeProject` on load;
  a bad entry is dropped with a warning, never fatal to the library.

### 4.2 Migration v1 → v2 (non-destructive, recoverable)

1. First v2 boot: v2 key absent + v1 key present → read v1 via the existing
   `unwrapStored` + `normalizeProject` (identical validation path).
2. Write v2 envelope with `activeProjectId = v1 project.id` and
   `projects = [v1Project]`; **re-read and verify** (parse + normalise +
   id/name equality) before considering migration done.
3. **Leave the v1 key untouched** as the rollback snapshot. Do not delete
   it in S6; removal is a separate, later, PM-approved step (D6).
4. If verification fails → keep using v1 (current behaviour) and surface a
   status error; never partially migrate.
5. Rollback at any time: ship a build reading v1 (pre-S6) — it ignores the
   v2 key. Caveat documented: edits made in a v2 session are not in the v1
   snapshot (mitigation: v1 key still holds the pre-S6 state; PM-exported
   JSON remains the portable backup).

### 4.3 Corruption policy (fixes §1.7 gap)

- Unreadable v2 payload → quarantine the raw text to
  `roomora-projects-v2.corrupt-<timestamp>` (preserved for recovery),
  fall back to: valid v2 backup → v1 snapshot → default project; status
  error banner explains in Persian.
- Keep a last-good copy: before overwriting v2 on migration and on schema
  writes, retain the previous payload under a `.backup` key (single slot).
- Autosave never overwrites a quarantined payload silently: the fallback
  chain state is explicit in `StorageStatus` (new optional fields are
  additive).

### 4.4 Library API (additive; store contract grows only by addition)

Thin actions delegating to the persistence module (single writer, like
today's status store):

- `listProjects()` → derived summaries (id, name, kind, dims,
  furnitureCount, updatedAt, isActive)
- `openProject(id)` → flush current active into the library, set active,
  `loadProject(snapshot)` (selection cleared by existing action)
- `createProject(template?)` → new id/timestamps; default = current
  `createDefaultProject()` preset room (decision D2); becomes active
  **after** the previous active is safely stored (autosave already did)
- `duplicateProject(id)` → deep copy, new project id, name + « (کپی)»,
  timestamps now; furniture item ids regenerated (decision D3)
- `renameProject(id, name)` → for the active project this is `setName`
- `deleteProject(id)` → ConfirmDialog in UI (§5); deleting the active
  project switches to the most-recent remaining one, or creates a default
  (library is never empty); deleting the last remaining project is
  refused by the same path
- Import JSON → **adds as a new project** (fresh id if colliding) instead
  of overwriting the active one; overwrite requires explicit confirm (D5)

### 4.5 Optional: moh-format file import (decision D4 — deferrable)

Feasible via a dedicated adapter (`mohSnapshotToCanonical`) feeding the
existing `normalizeProject` gate, handling both moh shapes (stored
snapshot and its `{schema:'roomora.design.v1',…}` export wrapper):
`dimensions.length→depth`, `materials` colour-ids→nearest canonical
wall/floor/curtain configs, `curtain.openPercent→open`,
`lighting{intensity,warmth}`→nearest preset, furniture
`{catalogId→type, [x,0,z], rotation°→rad, scale clamped}`, `locked`
dropped, `editorMode→kind`. Lossy by nature; the adapter must return a
Persian warnings list (same pattern as `normalizeProject`). Recommendation:
**defer to a later optional commit**; S6 ships canonical import-as-new
first. The moh storage key is never read directly.

### 4.6 Multi-tab & quota

- Quota: writes already fail honestly (`saveStoredProject→false`+banner).
  Each project is a few KB–tens of KB; a soft cap (e.g. 50 projects) with a
  Persian error is proposed as D5-alternative — or quota-only honesty.
- Multi-tab: last-writer-wins today for one project; v2 keeps the same
  semantics and optionally reloads the library on the `storage` event
  (phase-2 candidate, low priority).

---

## 5. Phase 4 — UI proposal (TASK020 design language)

Reuse existing primitives only (warm sand/terracotta, white warm-shadow
cards, `Modal`, `Badge`, `Button`, `ConfirmDialog`); no new visual system.

- **ProjectsModal → project library:** header stays «مدیریت پروژه»;
  autosave/storage banners unchanged (honest status incl. migration/
  quarantine notices). Below: scrollable project rows — name (truncated),
  meta line (ابعاد • N جزء • faDate به‌روزرسانی), «پروژه فعال» badge on the
  active row; per-row actions: باز کردن (primary on inactive rows),
  تغییر نام (inline input), کپی, حذف (danger → ConfirmDialog echoing the
  project name + count; confirm label «حذف پروژه»). Top action row:
  «پروژه جدید» primary. Footer actions kept: خروجی JSON (active project),
  ورود پروژه (import-as-new, §4.4).
- **Guards:** delete of the active project explains the switch-to-next
  behaviour inside the confirm text; delete is impossible for the sole
  remaining project (button hidden/disabled with tooltip text).
- **ExportModal:** add a resolution segmented control
  («اندازه نمایش» | «۲ برابر» | «۳ برابر») preserving aspect; filename
  becomes project-name slug + timestamp (moh-style safe name, canonical
  payload); busy/disabled states already exist. Header (TASK020) and
  StatusBar unchanged except the §1.1 badge honesty fix (reflects
  `persistent`/`lastError`).
- **Mobile:** single-column rows, ≥40px touch targets, modal list capped
  with internal scroll (same pattern as the Task 022 Inspector sheet);
  actions wrap, nothing overlaps the viewport gizmo/Inspector zones
  (modals are outside the viewport, as today).

---

## 6. Risks

| # | Risk | Mitigation in this design |
|---|---|---|
| R1 | Rollback divergence: pre-S6 build reads stale v1 snapshot | v1 key never deleted in S6; documented caveat; JSON export = portable backup |
| R2 | Truncated/corrupt v2 write loses library | Quarantine + last-good `.backup` + verify-after-migrate (§4.2–4.3) |
| R3 | localStorage quota with many projects | Honest failure banner (exists); optional soft cap (D5) |
| R4 | Two tabs autosaving concurrently | Last-writer-wins (status quo), optional `storage`-event reload |
| R5 | Import overwriting work (today's behaviour) | Import-as-new + confirm for overwrite (§4.4) |
| R6 | moh-import mapping silently wrong | Dedicated adapter + warnings list; gated as optional D4 |
| R7 | 3× PNG capture janks low-end GPUs | Busy state exists; capture is one frame; test at 3 sizes (gate) |
| R8 | Contract creep | `DesignProject` untouched; store additions additive only |
| R9 | `preserveDrawingBuffer` perf cost (pre-existing) | Explicit render-before-capture (Yousef pattern) keeps the door open to removing it later |
| R10 | Header badge overstates save health | Honest badge from `StorageStatus` (§5) |

## 7. Decisions requested from PM (blocking implementation)

- **D1 — v2 key:** new key `roomora-projects-v2` with v1 key retained
  untouched as rollback snapshot (**recommended**) vs. same-key envelope
  upgrade to `roomora-project-v1`.
- **D2 — New project template:** current default preset room (پذیرایی
  ایرانی) (**recommended**, matches today's reset) vs. empty room option.
- **D3 — Duplicate:** regenerate furniture item ids in the copy
  (**recommended**) vs. keep them.
- **D4 — moh JSON import:** defer to an optional later commit
  (**recommended**) vs. include in S6.
- **D5 — Project cap:** quota-honesty only (**recommended** for S6) vs.
  hard cap (value?) with Persian refusal.
- **D6 — v1 key deletion:** never in S6 (**recommended**); revisit after
  S6 ships and PM confirms the library in production.

## 8. Execution plan (only after approval; separate commits per PM rule)

1. **Commit A — storage core:** v2 envelope read/write, v1→v2 migration +
   verification, quarantine/backup, library persistence module; existing
   single-project behaviour preserved via the active-project path.
   Tests: migration (envelope + legacy raw), refresh recovery, multi-
   project independence, delete-guard logic, corrupt-v2 fallback chain,
   future-version refusal. Gates: typecheck/test/lint/build.
2. **Commit B — library actions + ProjectsModal UI:** create/open/rename/
   duplicate/delete, import-as-new; browser QA desktop+mobile, screenshots.
3. **Commit C — PNG enhancement:** explicit render-before-capture, honest
   failure, 1×/2×/3× resolution, slug filename; ExportModal control;
   browser test at 3 resolutions (aspect recorded), screenshots.
4. **Commit D (only if D4 approves) — moh import adapter** + mapping tests.
5. Header badge honesty fix rides with B (tiny, same surface).

Acceptance mapping (PM gates): migration test → A; refresh recovery → A+B
browser; independent projects → A+B; accidental-delete prevention → B
(confirm + last-project guard); JSON import/export → B; PNG 3 resolutions
→ C; corrupt-data safe recovery → A tests + B banner QA. Full gates +
desktop/mobile browser QA at each commit. No merge to `main`.

## 9. Evidence index

- Assets: `docs/task-023-assets/01-projects-modal-current.png`,
  `02-png-1440x900.png`, `03-png-1024x768.png`, `04-png-390x844.png`,
  `05-export-sample.json`, `06-corrupt-recovery.png`,
  `07-corrupt-fresh.png` (fresh-context corruption: default restored,
  banner «خوانا نبود», corrupt value preserved, 0 page errors).
- Code refs: `src/store/persistence/projectStorage.ts`,
  `src/store/validation.ts`, `src/store/slices/projectSlice.ts`,
  `src/scene/canvasBridge.ts`, `src/components/workspace/modals/*`.
- External-stack refs consulted read-only: moh `fddde7ec`
  (`src/store/useRoomoraStore.ts`, `src/utils/exportCanvas.ts`,
  `src/features/editor-ui/modals/ExportModal.tsx`), Yousef `d4869a5`
  (`src/lib/exportBridge.ts`, `src/components/Scene/Viewport.tsx`).
- Prior plan alignment: `docs/INTEGRATION-EXECUTION-PLAN.md` lines 96–103,
  121 already anticipated S6 v2 migration and evaluating moh exportCanvas
  at S6 — this document is that evaluation's outcome.

**⏸ STOP — awaiting PM approval of D1–D6 before any contract, persistence
or migration change.**
