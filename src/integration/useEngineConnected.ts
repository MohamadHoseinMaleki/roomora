// Engine-connection hooks for the S5 workspace shell (split from
// engineSceneAdapter.tsx in Task 019 to keep react-refresh happy).
import { useEffect, useState } from 'react';
import { canvasBridge } from '@/scene/canvasBridge';

/**
 * True while the canonical SceneCanvas has a live renderer registered.
 * Bidirectional (S6 Commit C): also flips back to false when the canvas
 * unmounts (schematic mode), so export UI never shows a stale "ready".
 */
export function useEngineConnected(): boolean {
  const [connected, setConnected] = useState<boolean>(() => canvasBridge.renderer !== null);
  useEffect(() => {
    const sync = () => setConnected(canvasBridge.renderer !== null);
    sync();
    const id = window.setInterval(sync, 300);
    return () => window.clearInterval(id);
  }, []);
  return connected;
}

/** Camera reset reaches the canonical canvas through the bridge (3D only). */
export function resetEngineView(): boolean {
  if (typeof canvasBridge.resetView !== 'function') return false;
  canvasBridge.resetView();
  return true;
}
