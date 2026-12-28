// ---------------------------------------------------------------------------
// TASK034 — canonical item-position range contract (declared for the
// Inspector / moh coordination).
//
// The store enforces ONE bounds rule for item centres: after rotation
// and scale, the item's axis-aligned footprint (plus a 0.02 m margin)
// must stay fully inside the room (`clampXZInsideRoom` in
// @/store/slices/furnitureSlice — the single source of truth, unchanged
// by TASK034). `itemPositionRange` below is the exact, closed-form
// expression of that rule as an allowed centre range:
//
//   range = ±max(0, roomHalfExtent − rotatedHalfExtent(size, scale, rot))
//
// CONTRACT for every position slider (Inspector today, moh shell UI):
// bind the slider's min/max to THIS range for the selected item —
// recomputed whenever size/scale/rotation/room dimensions change —
// never to a fixed room-half-minus-constant range. A slider bound to
// the contract can never enter the dead zone the old
// `±(dim/2 − 0.3)` Inspector range had (thumb travelling with no
// movement, value snapping back on release), because the range ends
// exactly where the store clamp begins (proven by the unit tests in
// ./__tests__/roomBounds.test.ts, which assert the range equals the
// store clamp's extremes).
//
// TASK034 declares this contract from the engine side only:
// Inspector.tsx is intentionally untouched (ownership rule), so moh
// adopts the range in the Inspector follow-up. The clamp FORMULA
// itself is unchanged pending TASK036's final GLB dimension table —
// after that lands, re-verify these bounds against the fitted GLB
// bounding boxes (TASK030 finding F-07).
// ---------------------------------------------------------------------------

import { rotatedHalfExtents } from '@/store/slices/furnitureSlice';
import type { RoomDimensions } from '@/store/types';

/** Allowed centre range (metres) for one furniture item inside a room. */
export interface ItemPositionRange {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** TASK040: vertical base range — floor (0) to ceiling minus the
   *  item's effective height (size × scale × heightScale). */
  minY: number;
  maxY: number;
}

/**
 * The exact centre range the store clamp allows for an item of
 * `size` ([W,H,D] metres) at `scale`/`rotationY` inside `dims`.
 * Identical bounds to `clampXZInsideRoom`: clamping any (x, z) with
 * that helper yields a point inside this range, and both extremes of
 * the range are reachable (except the degenerate tiny-room case,
 * where the range collapses to the room centre, matching the clamp).
 */
export function itemPositionRange(
  size: [number, number, number],
  scale: number,
  rotationY: number,
  dims: RoomDimensions,
  heightScale = 1,
): ItemPositionRange {
  const [hx, hz] = rotatedHalfExtents(size, scale, rotationY);
  const maxX = Math.max(0, dims.width / 2 - hx);
  const maxZ = Math.max(0, dims.depth / 2 - hz);
  // TASK040: identical bounds to `clampYInsideRoom` in the store slice.
  const maxY = Math.max(0, dims.height - size[1] * scale * heightScale);
  return { minX: -maxX, maxX, minZ: -maxZ, maxZ, minY: 0, maxY };
}
