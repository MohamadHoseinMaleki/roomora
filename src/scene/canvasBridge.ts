import type * as THREE from 'three';

/**
 * Bridge between the 3D canvas and plain DOM/UI code.
 * SceneCanvas registers the renderer + camera reset here so header
 * actions (PNG export, reset view) can reach the WebGL canvas.
 * The canvas is created with preserveDrawingBuffer, so toBlob is safe.
 */
export const canvasBridge: {
  renderer: THREE.WebGLRenderer | null;
  resetView: (() => void) | null;
} = {
  renderer: null,
  resetView: null,
};

export function exportCanvasPNG(filename = 'roomora-design.png'): boolean {
  const { renderer } = canvasBridge;
  if (!renderer) return false;
  const canvas = renderer.domElement;
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, 'image/png');
  return true;
}
