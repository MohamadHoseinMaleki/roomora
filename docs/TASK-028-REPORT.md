# TASK 028 — Absolute PNG Cap Boundary Fix Report

**Branch:** `feature/mhm/task-028-png-cap-boundary-fix` (from TASK027 `92b673d`)
**Scope honored:** ONLY the boundary resize decision in
`src/scene/canvasBridge.ts` + its regression tests. No UI, Store,
Persistence, JSON-export or engine changes. No merge to `main`.

## The defect

The resize gate was a percentage tolerance:

```ts
const scaled = Math.abs(effectiveScale - 1) > 0.01;
```

For a buffer that exceeds the cap by only a few pixels — e.g. **8200×4000
at 1×**, where `effectiveScale = 8192/8200 ≈ 0.99902` (diff ≈ 0.00098) —
the gate evaluated `false`, no resize ran, and the capture was taken at
8200px, silently violating the absolute 8192px cap.

## The fix (dimension-based decision)

```ts
const scaledWidth = Math.round(bufferWidth * effectiveScale);
const scaledHeight = Math.round(bufferHeight * effectiveScale);
const scaled =
  bufferWidth > MAX_CAPTURE_DIMENSION ||
  bufferHeight > MAX_CAPTURE_DIMENSION ||
  scaledWidth !== Math.round(bufferWidth) ||
  scaledHeight !== Math.round(bufferHeight);
```

Resize now happens whenever the unscaled buffer would breach the cap
( by even one pixel ) or the requested scale changes the output size.
No tolerance is involved; the existing rounding guard and the
`finally` restoration (pixel ratio + size + re-render) are unchanged.

## Regression tests (+3, suite 107 → 110)

For an **8200×4000** buffer (fake renderer, `src/scene/__tests__/canvasBridge.test.ts`):

1. **1× success** — captured exactly `8192×3996` (resize actually ran:
   pixel-ratio history grows, width ≠ 8200), both dimensions ≤8192,
   aspect `8192/3996 ≈ 2.0501` vs expected `2.05`, original size
   (`8200×4000`) and pixel ratio (1) fully restored afterwards.
2. **3× success** — same capped `8192×3996`, aspect preserved, restored.
3. **Failed capture (null blob)** — attempt itself capped (`≤8192` both
   dims), resolves `false`, no download, size/pixel ratio restored.

## Gates (re-run after QA)

- `npm test` — **110/110** ✅ (all TASK026/027 tests stay green)
- `npm run typecheck` ✅ · `npm run lint` — 0 errors, 1 accepted pre-existing warning ✅ · `npm run build` ✅

## Browser QA — exact boundary case (`docs/task-028-assets/`)

Driven against the real app module instance in the dev server,
`try/finally`-wrapped (browser guaranteed closed), with polling:

- Same synchronous task inflated the live renderer to an exact
  **8200×4000** drawing buffer (client `1025×500` @ pixelRatio 8) and
  clicked PNG at 1× — no RAF frame could interleave.
- `toBlob` was invoked with **`8192×3996`** (resize ran despite
  `effectiveScale ≈ 0.999`); download event followed ~1.3s later.
- PIL-verified download `export-boundary-8200.png`: PNG, **8192×3996**,
  both dimensions ≤8192, ratio 2.0501 (expected 2.05) — aspect preserved.
- After export the bridge state was restored to pixelRatio 8 /
  buffer `8200×4000`; after resetting to 1× a normal export succeeded.
- **0 page errors** in all phases. Screenshot `01-boundary-result.png`
  shows the success flash («تصویر صحنه سه‌بعدی دانلود شد») at 1× quality.

Transparency note: the first QA attempt in the previous session lost its
download observation and crashed the sandbox (orphan browser). It was
discarded wholesale; the evidence above is from the clean, re-run
`try/finally` + polling harness only.

## Changed files

| File | Change |
|---|---|
| `src/scene/canvasBridge.ts` | Dimension-based resize decision (only logic change). |
| `src/scene/__tests__/canvasBridge.test.ts` | +3 boundary regression tests (8200×4000 @1×/@3×/failed). |
| `docs/TASK-028-REPORT.md`, `docs/task-028-assets/*` | This report + browser evidence (screenshot + real exported PNG). |

⏸ **STOP** — pushed, awaiting PM review. No merge to `main`.
