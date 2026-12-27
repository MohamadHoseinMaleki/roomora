# TASK037 — Final Integration, MVP Acceptance & Release Candidate

**Branch:** `feature/mhm/task-037-final-integration`
**Base:** `da429301b868387a21118f66cc0203f4bd182a05` (TASK028 tip, the last
consolidated point on the pre-033 line)
**Mode:** integration + minimal semantic fixes + full real-browser acceptance.
No PR, no merge to `main`. Prior branches untouched.

## 1. Integration (merges, in order)

All four approved branches were fetched, diff-reviewed against Base, and
merged `--no-ff`. File-overlap check vs Base found **zero textual conflicts
and zero pairwise file overlaps**; the only integration work was semantic.

| Order | Branch | Tip integrated | Merge commit | Gates after merge |
|---|---|---|---|---|
| 1 | `feature/mhm/task-033-storage-final` | `340f183` | `544e7fd` | typecheck ✅, 117/117 |
| 2 | `feature/mhm/task-036-assets-harmonisation` | `f71463c` | merge commit | 121/121 |
| 3 | `feature/mhm/task-034-3d-interaction-polish` | `40ea36d` | `001da38` | typecheck ✅, 131/131 |
| 4 | `feature/mhm/task-035-responsive-ui-modal-status` | `6d511e9` | `54d092f` | typecheck ✅, 135/135 |

Diff review before merging (vs Base): TASK033 7 files (+534/−36, Store/
persistence/tests only); TASK036 measured GLB sizes in `furniture.ts` +
catalog/licence data; TASK034 `roomBounds.ts` + `canvasBridge.ts` clean-export
+ `SceneCanvas` interaction fixes; TASK035 responsive shell/modals/status.

## 2. Integration fixes A–F (commit `030bd79`)

- **A — Honest project operations (`ProjectsModal.tsx`).** `handleCreate` /
  `handleOpen` now consume the real TASK033 booleans: on `false` the modal
  **stays open** with an error flash (and the library error banner stays
  visible); success behavior unchanged. JSON import also checks its save
  result. A persistent, non-dismissible conflict banner shows whenever
  `hasExternalLibraryConflict()` is true, with a «بارگذاری مجدد» button
  (`location.reload()`).
- **B — Shared position range (`Inspector.tsx`).** The Inspector no longer
  re-implements clamp math; its position sliders bind directly to TASK034's
  canonical `itemPositionRange(size, scale, rotationY, dims)`. Bounds are
  recomputed per render, so scale/rotation/room changes move them live.
  Browser proof: setting the horizontal slider to its min (−1.980756…) lands
  the store at exactly −1.980756… — no dead zone, no store rejection.
- **C — Shared duplication (`furnitureSlice.ts` + `SceneCanvas.tsx`).**
  Corner-safe placement moved **into the store's `duplicateItem`** (inward-first
  offset ladder, first candidate whose clamped centre differs from the source),
  so the Inspector and 3D-toolbar paths behave identically; the TASK034
  toolbar-local patch was removed in favour of the canonical action.
  +3 unit tests (open-space classic offset, corner, rotated corner).
- **D — Mobile `SelectedToolbar` (`SceneCanvas.tsx`).** Container capped at
  `max-w-[calc(100%-1rem)]` with internal horizontal scroll; buttons are
  `shrink-0 whitespace-nowrap`; text labels collapse to icons below `sm`
  (aria-labels/title retained). At 390px: toolbar 359.8px wide, fully inside
  the viewport, `scrollWidth == 390`; Inspector sheet and toolbar stack
  without overlap (toolbar bottom 796px, sheet raised above it).
- **E — GLB tint (`Inspector.tsx`).** For GLB types whose catalog entry
  declares no `tintMaterials` (`tv`, `floorLamp`, `plant`), the color input is
  **disabled** with «رنگ این مدل ثابت است»; tintable GLBs (e.g. sofa) keep the
  enabled control (transparent-overlay input, «رنگ پیش‌فرض کاتالوگ»/reset).
- **F — Presets.** Visual check with TASK036 dimensions: living preset TV sits
  flush on the tvStand (y=0.45 + baseY against the new 0.62-high stand);
  bedroom bed/nightstands/wardrobe clamp inside the room with no wall
  protrusion. **No preset coordinate changes were needed.**

## 3. Quality gates (final integrated tree)

| Gate | Result |
|---|---|
| `npm run typecheck` | ✅ clean |
| `npm test` | ✅ **138/138** (16 files; +3 TASK037 duplication tests) |
| `npm run lint` | ✅ 0 errors, 1 pre-existing warning (`react-refresh/only-export-components` in `FurniturePanel.tsx`, present since long before TASK037) |
| `npm run build` | ✅ succeeds |

## 4. Real-browser acceptance (headless Chromium, fresh dev server)

28 automated checks, **28 pass / 0 fail / 0 page errors** on desktop (1440),
tablet (768) and mobile (390) contexts:

| # | Scenario | Result | Evidence |
|---|---|---|---|
| 1 | Site loads on desktop | ✅ | `acc-01-desktop-load.png` |
| 2 | Site loads on mobile (390px) | ✅ | `acc-12/13`, scrollWidth 390 |
| 3 | Create new project (UI) | ✅ | count 1→3 with modal closing on success |
| 4 | Select room & bathroom kinds | ✅ | `acc-02-bathroom.png`, kind/enabled flip both ways |
| 5 | Add furniture via UI | ✅ | pouf added 11→12, auto-selected |
| 6 | Select/move with mouse **and** touch | ✅ | mouse drag [0,0,0]→[1.94,0,0.07]; touch drag [0,0,0]→[−0.21,0,1.44]; tap-empty-floor deselects |
| 7 | Rotate / resize | ✅ | +15° chip exact; scale slider 1.4 = store 1.4 |
| 8 | Duplicate centre + corner, **both** paths | ✅ | centre (+0.35,+0.35) exact via Inspector; corner copy [1.63,1.20] ≠ source [1.98,1.55] via 3D toolbar (and Inspector path in exploratory run) |
| 9 | Manual save | ✅ | «ذخیره فوری» success flash |
| 10 | Autosave | ✅ | v2 `savedAt` advanced after mutation (…719283→…726817) |
| 11 | Refresh + project recovery | ✅ | name/count/kind identical after reload |
| 12 | Rename / duplicate / delete project | ✅ | UI flows incl. ConfirmDialog; counts 1→2→3→2 |
| 13 | Storage-failure honesty | ✅ | sabotaged `setItem`: create refused, **modal stays open**, red error banners visible, active project unchanged — never shown as success (`acc-07-storage-failure.png`) |
| 14 | Two-tab conflict prevention | ✅ | tab B: `hasExternalLibraryConflict()=true`, save `false`, persistent banner +reload button; click «بارگذاری مجدد» → recovered (`acc-09-conflict-tabB.png`) |
| 15 | PNG export 1×/2× clean | ✅ | 1024×745 → 2048×1490, aspect preserved, ≤8192; exported frames show **no gizmo, no selection box** (`acc-png-1x.png`, `acc-png-2x.png`) with an item selected |
| 16 | GLB + procedural fallback | ✅ | GLBs render normally; with `*.glb` blocked, canonical procedural models render, 0 page errors (`acc-10-fallback.png`) |
| 17 | Widths 390 / 768 / 1440 | ✅ | 1440 desktop; 768 tablet scrollWidth 768 (`acc-11-tablet768.png`); 390 mobile no overflow (`acc-12-mobile-expanded.png`) |

Plus fix-specific checks: **B** slider-extreme lands store exactly on the
range min; **E** `tv`/`plant` tint disabled=true with «رنگ این مدل ثابت است»,
`sofa` enabled=false-disabled with catalog-default label (browser-verified).

### Remaining errors / honest notes

- **Page errors: none** across all contexts. One console error line is
  *expected*: during scenario 13 the app's own `[Roomora:library-backup-write]`
  log of the sabotage-induced quota failure — the failure path working as
  designed (error surfaced in UI, not hidden).
- Lint retains the single pre-existing `react-refresh` warning (not TASK037 scope).
- On mobile the expanded Inspector sheet scrolls internally; the scale row may
  sit below the fold until scrolled — reachable, not clipped (TASK035 sheet design, unchanged).
- Duplicate copies at a corner are centre-distinct but footprints can still
  overlap (there is no collision system) — same accepted semantics as TASK034.
- QA harness notes (no app changes resulted): two harness bugs were found and
  fixed during the run (preset called with a string instead of a `RoomPreset`
  object; a touch-drag started under the expanded sheet). The final numbers
  above are from one clean full run after those fixes.

## 5. Screenshots (`docs/task-037-assets/`)

`preset-living.png`, `preset-living2.png`, `preset-bedroom.png`,
`dup-corner-inspector.png`, `dup-corner-toolbar.png`,
`mobile-390-initial/selected/after-drag.png`, `acc-01-desktop-load.png`,
`acc-02-bathroom.png`, `acc-03-mouse-drag.png`, `acc-04-tint-sofa.png`,
`acc-05-duplicate-corner.png`, `acc-06-projects-modal.png`,
`acc-07-storage-failure.png`, `acc-09-conflict-tabB.png`,
`acc-10-fallback.png`, `acc-11-tablet768.png`, `acc-12-mobile-expanded.png`,
`acc-13-mobile-final.png`, `acc-png-1x.png`, `acc-png-2x.png`.

## 6. Definition of Done — verified

Site opens on phone and laptop; user can create a room, add furniture,
move/rotate/resize it, save the project and recover it after refresh, and
export a clean PNG; storage and interaction errors are never hidden (failed
create keeps the modal open with a visible error; cross-tab writes are
refused with a persistent reload banner).

**Status:** branch pushed as-is. **No PR opened, no merge to `main`.**
Awaiting explicit approval before any merge/release step.
