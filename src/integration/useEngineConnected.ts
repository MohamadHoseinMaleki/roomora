// Engine-connection hooks for the S5 workspace shell (split from
// engineSceneAdapter.tsx in Task 019 to keep react-refresh happy).
import { useEffect, useState } from 'react';
import { canvasBridge } from '@/scene/canvasBridge';

/** True once the canonical SceneCanvas has registered a live renderer. */
export function useEngineConnected(): boolean {
  const [connected, setConnected] = useState<boolean>(() => canvasBridge.renderer !== null);
  useEffect(() => {
    if (canvasBridge.renderer) {
      setConnected(true);
      return undefined;
    }
    const id = window.setInterval(() => {
      if (canvasBridge.renderer) {
        setConnected(true);
        window.clearInterval(id);
      }
    }, 300);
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
