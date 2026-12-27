# TASK 027 — Commit C Final QA Fix Report

**Branch:** `feature/mhm/task-027-png-export-final-fix` (from TASK026 `24804a6`)
**Scope honored:** ONLY the two specified defects. No UI, Store,
Persistence, JSON-export or engine changes beyond the named fixes.
No merge to `main`.

## Fix 1 — `renderFrame` is mandatory before capture

- `exportCanvasPNG` now captures `const renderFrame = canvasBridge.renderFrame`
  up front and returns `false` (no capture attempt, no download) when
  **either** the renderer or `renderFrame` is missing. The internal
  render step calls the captured function directly (no optional chaining),
  so success can never be reported without the latest-frame guarantee.
- Regression test: renderer present + `renderFrame = null` → resolves
  `false`, zero `toBlob` calls, zero `createObjectURL` calls, pixel-ratio
  history untouched.

## Fix 2 — the 8192px cap is absolute (downscale below 1× when needed)

- Effective scale is now `min(scale, 8192/bufferW, 8192/bufferH)` with **no
  1× floor**, and resizing applies whenever `|effectiveScale − 1| > 0.01`
  — so an initial buffer already over the cap is captured DOWNscaled
  (uniform factor ⇒ aspect preserved) instead of silently ignoring the cap.
- A second guard shrinks the target pixel ratio until both **rounded**
  buffer dimensions fit ≤8192, so float rounding can never produce 8193.
- Restoration is unchanged and total: `finally` restores pixel ratio +
  size and re-renders on every path (success, null blob, wrong MIME,
  thrown render, downscale).
- Regression tests: 12000×3000 buffer at 1× → captured 8192×2048 (aspect
  4.0 preserved), fully restored after; same buffer at 3× → still capped;
  oversized + null blob → `false`, attempt itself capped, renderer restored.

## Changed files (2 code + tests + evidence)

| File | Change |
|---|---|
| `src/scene/canvasBridge.ts` | Fixes 1+2 above (only file with logic changes). |
| `src/scene/__tests__/canvasBridge.test.ts` | +4 regression tests (renderFrame-missing refusal; oversized-buffer downscale at 1× and 3×; failed-oversized restoration). |
| `docs/TASK-027-REPORT.md`, `docs/task-027-assets/*` | This report + browser evidence. |

## Gates

- `npm test` — **107/107** (103 previous + 4 new) ✅
- `npm run typecheck` ✅ · `npm run lint` — 0 errors, 1 accepted pre-existing warning ✅ · `npm run build` ✅

## Browser evidence (`docs/task-027-assets/`, 0 page errors)

Both scenarios exercised against the **real app module instance** in the
dev server (located via the loaded resource URL, so the exact
`canvasBridge` singleton the app uses was driven):

1. **Missing renderFrame** (`01-renderframe-missing.png`): registered
   renderFrame nulled in-page → PNG click produced **zero `toBlob`
   calls**, no download, and the honest Persian error flash
   («خروجی تصویر انجام نشد…»); engine badge correctly still showed ready —
   the refusal comes from the bridge contract, not UI state.
2. **Oversized buffer clamp** (`02-oversized-clamp.png`,
   `export-oversized-clamped.png`): renderer pixel ratio inflated to 10 in
   the same synchronous task as the export click (buffer **10240×8000** at
   click time) → captured PNG is exactly **8192×6400** (PIL-verified:
   format PNG, both dims ≤8192, ratio 1.28 preserved), pixel ratio restored
   to the pre-export value by the export itself, and a follow-up normal
   export succeeded after restoring ratio 1.

⏸ **STOP** — pushed, awaiting PM review. No merge to `main`.
