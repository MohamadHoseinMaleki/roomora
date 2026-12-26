// InspectorSlot — placement seam for the unified Inspector (Task 021).
//
// The Inspector CONTENT (`./Inspector.tsx`) is placement-agnostic and
// store-driven. This wrapper alone decides WHERE the card floats:
// bottom-left (physical, RTL-end) of the viewport — the Agent 4
// SelectedItemCard pattern adopted by the PM — full-width on mobile.
// Relocating the Inspector in the future = restyle this wrapper only;
// no store, engine or content changes are involved.
import { Inspector } from './Inspector';

export function InspectorSlot() {
  return (
    <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 sm:inset-x-auto sm:bottom-4 sm:left-4 sm:w-[320px]">
      <div className="pointer-events-auto">
        <Inspector />
      </div>
    </div>
  );
}
