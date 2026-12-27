// InspectorSlot — placement seam for the unified Inspector (Task 021).
//
// The Inspector CONTENT (`./Inspector.tsx`) is placement-agnostic and
// store-driven. This wrapper alone decides WHERE the card floats:
// bottom-left (physical, RTL-end) of the viewport — the Agent 4
// SelectedItemCard pattern adopted by the PM — full-width on mobile.
// Relocating the Inspector in the future = restyle this wrapper only;
// no store, engine or content changes are involved.
//
// Task 022 (overlap fix): in 3D mode the canonical SceneCanvas gizmo
// toolbar occupies the bottom-center band (~60px incl. its bottom-4
// margin). `raised` lifts the card 76px so BOTH the card and every gizmo
// control stay visible/clickable at the same time — card placement stays
// bottom-left, and no SceneCanvas/engine code is touched. In schematic
// mode there is no toolbar, so the card rests at the normal offset.
import { Inspector } from './Inspector';

export interface InspectorSlotProps {
  /** Lift the card above the 3D gizmo toolbar zone (3D mode only). */
  raised?: boolean;
  /** Optional shell-level delete handler (e.g. for undo-delete toast). */
  onDeleteItem?: (item: import('@/shared/contracts').FurnitureItem) => void;
}

export function InspectorSlot({ raised = false, onDeleteItem }: InspectorSlotProps) {
  return (
    <div
      className={[
        'pointer-events-none absolute inset-x-2 sm:inset-x-auto sm:left-4 sm:w-[320px] z-30',
        raised ? 'bottom-[68px] sm:bottom-[76px]' : 'bottom-2 sm:bottom-4',
      ].join(' ')}
    >
      <div className="pointer-events-auto">
        <Inspector onDeleteItem={onDeleteItem} />
      </div>
    </div>
  );
}
