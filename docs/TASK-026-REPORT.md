# TASK 026 — Commit C Report: S6 PNG Export Integration

**Branch:** `feature/mhm/task-026-s6-png-export` (from approved Commit B `518cc70`)
**Scope honored:** real-viewport PNG capture only. No main-contract change
(`DesignProject`/`RoomoraStore` untouched), no persistence change, no
capability removed/replaced (JSON export in the same modal unchanged), no
merge to `main`.

## Design (per approved TASK-023 §3.3)

Canonical `canvasBridge` remains the capture path (the only true 3D
snapshot), hardened with the Yousef-stack micro-improvements plus a
resolution ladder:

- **Latest-frame guarantee:** `SceneCanvas` registers an explicit
  `renderFrame` (gl.render of live scene/camera) on the bridge; export
  forces a fresh frame immediately before `toBlob`, so gizmo drags/edits
  made in the same instant are captured.
- **1×/2×/3× quality:** capture temporarily multiplies the renderer pixel
  ratio (same CSS size, same camera aspect → aspect preserved), clamped
  so no dimension exceeds 8192px; in a `finally` the exact previous
  pixel ratio/size is restored and the scene re-rendered. Export never
  mutates project/scene state (bridge-verified in browser QA below).
- **Honest failure:** `exportCanvasPNG` is now `Promise<boolean>` —
  `false` (never throws, never false-success) when: no renderer
  registered, zero-size canvas, blob null, non-PNG blob, or a thrown
  render/capture error. Registration is cleared on SceneCanvas unmount
  and `useEngineConnected` now flips back to false in schematic mode, so
  the modal's disabled state + «در انتظار نمای سه‌بعدی» badge are truthful.
- **Modal:** quality segmented control (اندازه نمایش / ۲ برابر / ۳ برابر,
  aria-pressed, disabled while busy or engine absent), async busy state
  with recovery, slug+timestamp filename (`<نام پروژه>-<ts>[-x2|-x3].png`).

## File-by-file changes

| File | Change |
|---|---|
| `src/scene/canvasBridge.ts` | Reworked: `renderFrame` bridge field, `PngExportScale`, async honest `exportCanvasPNG(filename, scale)` with pixel-ratio scaling, 8192 clamp, try/finally restoration + re-render. |
| `src/scene/SceneCanvas.tsx` | Registration only: `CameraBridge` registers `renderFrame` (gl/scene/camera closure, cleaned up on unmount); `SceneCanvas` clears `canvasBridge.renderer`/`renderFrame` on unmount (previously leaked a disposed renderer after switching to schematic). No rendering behaviour changes. |
| `src/integration/useEngineConnected.ts` | Bidirectional sync (300ms poll both ways) — previously latched `true` forever once connected. |
| `src/components/workspace/modals/ExportModal.tsx` | Quality selector, async export with honest success/error flashes, slug filenames. JSON path unchanged. |
| `src/scene/__tests__/canvasBridge.test.ts` | **New.** 8 fake-renderer tests: no-engine/zero-size/null-blob/wrong-MIME/render-throw honesty, render-before-capture order, 1× untouched, 2×/3× exact scaling + restoration, 8192 clamp with aspect preserved. |
| `src/components/workspace/__tests__/ExportModal.test.tsx` | **New.** 2 jsdom tests: disabled-without-engine honesty; 3× selection → capture through the real bridge code → success claimed only after capture, pixel ratio restored. |
| `docs/TASK-026-REPORT.md`, `docs/task-026-assets/*` | This report + evidence (incl. the exported PNGs themselves). |

## Tests

- New: 8 bridge unit tests + 2 modal component tests.
- Commit A/B suites unchanged and green.
- Full suite: **103/103** (93 previous + 10 new) ✅
- `npm run typecheck` ✅ · `npm run lint` — 0 errors, 1 accepted pre-existing warning ✅ · `npm run build` ✅

## Browser evidence (`docs/task-026-assets/`, 0 page errors everywhere)

Real downloads captured and verified with PIL (format/size/ratio):

| File | Format | Size | Note |
|---|---|---|---|
| `export-living-1x.png` | PNG | 1024×800 | native buffer |
| `export-living-2x.png` | PNG | 2048×1600 | exactly 2× |
| `export-living-3x.png` | PNG | 3072×2400 | exactly 3× |
| `export-bedroom-3x.png` | PNG | 3072×2400 | bedroom preset (selector retained 3×) |
| `export-bathroom-3x.png` | PNG | 3072×2400 | bathroom preset |
| `export-mobile-1x.png` | PNG | 390×744 | mobile native |
| `export-mobile-3x.png` | PNG | 1170×2232 | exactly 3× — fixes the 390px-wide mobile PNG found in the TASK-023 audit |

Aspect ratio identical across scales (1.2800 desktop, 0.5242 mobile).
Also verified: active project JSON in localStorage **byte-identical**
before/after the three living-room exports (export does not touch
project state); schematic mode disables PNG honestly (`03-…png`);
sabotaged `toBlob` (null blob) → no download, clear Persian error flash,
button re-enabled for retry (`04-export-failure.png`); modal quality UI
(`01-…png`), pristine viewport after exports (`02-…png`), mobile modal
(`05-…png`). The exported PNGs themselves are committed as evidence —
`export-living-2x.png` shows the real 3D viewport content.

## Honest limits

- Scale is relative to the current drawing buffer (dpr-capped display):
  on a 1× display 3× means 3× CSS pixels; on a 2× display the buffer is
  already doubled, so 3× output is 6× CSS pixels (clamped at 8192px).
- `preserveDrawingBuffer` stays enabled (pre-existing engine choice);
  the explicit render makes capture correct regardless.
- A window resize during the brief scaled capture is restored from the
  pre-export CSS size; R3F re-applies its own size on its next resize
  handling, so no lasting distortion is possible.

⏸ **STOP** — Commit C complete, pushed, awaiting PM approval. No merge.
