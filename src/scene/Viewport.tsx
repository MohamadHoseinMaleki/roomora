import { SceneCanvas } from './SceneCanvas';

/**
 * Viewport — the 3D integration interface (Task 001 shell boundary).
 *
 * This is the ONLY component the app shell (EditorPage) depends on for 3D.
 * The 3D agent may reimplement the internals freely (SceneCanvas, RoomShell,
 * FurnitureModel, future GLB loaders) as long as these guarantees hold:
 *
 *  - Renders the interactive 3D scene for the current Zustand project.
 *    All state is read from `useRoomoraStore` — no project props are drilled.
 *  - Selection / dragging / gizmo edits write back ONLY via store actions
 *    (`select`, `updateItem`, `setDragging`, ...; see @/shared/contracts).
 *  - Header-level actions reach the canvas through `canvasBridge`
 *    (`exportCanvasPNG`, camera reset) — see ./canvasBridge.ts.
 *  - Coordinate system: metres, origin at room centre/floor,
 *    X = width, Y = height, Z = depth (back wall at negative Z).
 *
 * A loading/error fallback may be added here later without touching callers.
 */
export interface ViewportProps {
  /** optional extra classes for the outer wrapper */
  className?: string;
}

export function Viewport({ className = '' }: ViewportProps) {
  return (
    <div className={`h-full w-full ${className}`}>
      <SceneCanvas />
    </div>
  );
}
