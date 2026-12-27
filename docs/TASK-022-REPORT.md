# TASK 022 — Report: Inspector / Gizmo-Toolbar Overlap Fix

**Branch:** `feature/mhm/task-022-inspector-overlap-fix` (from Task 021 `3d3908c`)
**Scope:** ONE placement-only fix. No 3D-engine logic change, no Store/contracts
change, no other redesign. TASK020/021 untouched behaviorally; no merge.

## Root cause

In desktop 3D, the unified Inspector card floats at the viewport's bottom-left
(PM-approved placement). The canonical `SceneCanvas` gizmo toolbar floats at
`bottom-4`, horizontally centered (`left-1/2 -translate-x-1/2`). At common
viewport widths the card's right edge reached into the toolbar's left segment,
covering its controls (Task 021 screenshot `02-card-3d.png`).

## Fix (placement seam only)

- `src/components/workspace/inspector/InspectorSlot.tsx` — new optional
  `raised` prop: in raised mode the wrapper sits at `bottom-[76px]` instead of
  `bottom-4`, i.e. exactly one gizmo-toolbar height (60px incl. its bottom
  margin) above the normal offset. Card placement remains bottom-left;
  content/geometry/engine untouched.
- `src/components/workspace/ViewportHost.tsx` — the 3D branch renders
  `<InspectorSlot raised />`; the schematic branch keeps the plain slot
  (schematic has no gizmo toolbar — Task 021 behavior there is unchanged).

`SceneCanvas.tsx` is **not modified at all** — no engine/toolbar logic change.

## Verification (real browser, synthetic room, selection open)

Numeric bounding-box proof (card vs gizmo duplicate button):

| Case | Card bottom | Gizmo top | Overlap |
|---|---|---|---|
| Desktop 3D (1440×900) | 792 | 813 | **false** (21px clearance) |
| Mobile 3D (390×844) | 736 | 757 | **false** (21px clearance) |
| Desktop schematic | 852 (= bottom-4, unchanged) | — (no toolbar) | n/a |

- All gizmo controls (translate/rotate/scale modes, ±15°, duplicate, delete)
  are visible and clickable while the card is open; clicking the gizmo
  **duplicate** with the card open created the copy and the card correctly
  followed the new selection (card still present, no stale data).
- Schematic card position pixel-identical to Task 021 (bottom-4).
- Mobile 3D: card raised above the toolbar zone, full-width sheet intact.
- 0 page errors on desktop and mobile.

Screenshots (`docs/task-022-assets/`):
`00-before-overlap.png` (Task 021 state) · `01-after-3d-raised.png` ·
`02-after-gizmo-duplicate.png` · `03-schematic-unchanged.png` ·
`04-mobile-3d-raised.png` · `05-mobile-schematic.png`.

## Gates

- `npm run typecheck` ✅ · `npm test` — 54/54 ✅ · `npm run lint` — 0 errors,
  1 accepted pre-existing warning (`FurniturePanel` react-refresh export) ·
  `npm run build` ✅ (pre-existing chunk-size advice only).

## Changed files (2)

- `src/components/workspace/inspector/InspectorSlot.tsx` — `raised` prop.
- `src/components/workspace/ViewportHost.tsx` — pass `raised` in the 3D branch.

Plus this report and the six screenshots above.

## Honest limits

- The raise is a fixed 76px offset matched to the toolbar's current height;
  if the toolbar ever grows taller, `InspectorSlot.raised` is the single
  place to retune. The card top may extend higher on short viewports, but the
  card already caps its height (`max-h-[72vh]`, internal scroll — Task 021).
- No other Task 021/020 behavior was changed by this task.

Awaiting final PM approval. Not merged to `main`.
