// ---------------------------------------------------------------------------
// Roomora — engineSceneAdapter (Task 019 / S5)
// ---------------------------------------------------------------------------
// Connects the ported moh ViewportHost to the CANONICAL 3D engine. The
// canonical <Viewport/> reads useRoomoraStore directly (documented seam in
// src/scene/Viewport.tsx): it needs no project props, no moh contracts and
// no mode plumbing. This adapter is therefore intentionally thin:
//   - CanonicalSceneViewport mounts the canonical viewport.
//   - useEngineConnected reports, honestly, whether SceneCanvas has
//     registered its WebGL renderer on canvasBridge yet (drives the
//     StatusBar "موتور 3D متصل" indicator and PNG-export availability).
// All scene behaviour (gizmo, drag, GLB loading, clamping) stays untouched
// inside src/scene/* — S5 changes no engine code.
// (Connection hooks live in ./useEngineConnected.)
// ---------------------------------------------------------------------------
import { Viewport } from '@/scene/Viewport';

export function CanonicalSceneViewport() {
  return <Viewport />;
}
