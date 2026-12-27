import type * as THREE from 'three';

/**
 * Bridge between the 3D canvas and plain DOM/UI code.
 *
 * SceneCanvas registers the live renderer plus an explicit `renderFrame`
 * callback (S6 Commit C) so PNG export can:
 *  1. force a fresh frame of the LATEST state right before capture
 *     (no reliance on whichever frame happened to be presented last), and
 *  2. temporarily render at a higher pixel ratio for 1x/2x/3x output,
 *     restoring the exact previous pixel ratio/size afterwards and
 *     re-rendering so the on-screen canvas is never left blank or stale.
 *  3. (TASK034) hide editor overlays (selection box / gizmo) around the
 *     capture — via the optional `setOverlaysVisible` registration — and
 *     restore them afterwards on every path, so exports are clean renders.
 * The canvas is created with preserveDrawingBuffer, so toBlob is safe.
 * Registration is cleared on SceneCanvas unmount — a null renderer means
 * "no live 3D viewport" (e.g. schematic mode) and export must refuse.
 */
export const canvasBridge: {
  renderer: THREE.WebGLRenderer | null;
  resetView: (() => void) | null;
  /** Synchronously render the current scene/camera (latest state). */
  renderFrame: (() => void) | null;
  /**
   * TASK034: hide/restore editor overlays (selection box, gizmo) around a
   * capture so exported PNGs are clean renders of the scene, not of the
   * editing chrome. Optional on purpose: captures without an overlay
   * registration still succeed (existing fakes/tests), they just may
   * include overlays. Implementations must toggle synchronously — the
   * hide happens immediately before the forced latest-frame render.
   */
  setOverlaysVisible: ((visible: boolean) => void) | null;
} = {
  renderer: null,
  resetView: null,
  renderFrame: null,
  setOverlaysVisible: null,
};

/** Capture scale relative to the current drawing-buffer resolution. */
export type PngExportScale = 1 | 2 | 3;

/** Hard cap for any single capture dimension (guards gigapixel buffers). */
const MAX_CAPTURE_DIMENSION = 8192;

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    } catch {
      resolve(null);
    }
  });
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Capture the live 3D viewport as a real PNG download of the actual canvas
 * the user sees (never a schematic or substitute render). `scale` 1/2/3
 * multiplies the current drawing-buffer resolution; the effective scale is
 * clamped so no dimension exceeds MAX_CAPTURE_DIMENSION — including
 * DOWNSCALING below 1x when the initial buffer already exceeds the cap.
 * The renderer pixel ratio/size are restored exactly afterwards and the
 * scene is re-rendered, so export never changes the project or leaves the
 * viewport altered. Both the renderer AND `renderFrame` are required: a
 * capture without the latest-frame guarantee must never report success.
 * Resolves `false` (never throws, never downloads) when the engine or
 * render callback is unavailable, the capture fails, or the blob is not
 * a PNG — callers must not claim success on `false`.
 */
export async function exportCanvasPNG(
  filename = 'roomora-design.png',
  scale: PngExportScale = 1,
): Promise<boolean> {
  const renderer = canvasBridge.renderer;
  const renderFrame = canvasBridge.renderFrame;
  const setOverlaysVisible = canvasBridge.setOverlaysVisible;
  // Both halves of the registration are mandatory: without renderFrame we
  // cannot guarantee the captured frame includes the latest scene state.
  if (!renderer || !renderFrame) return false;
  const canvas = renderer.domElement;
  if (!canvas || canvas.width === 0 || canvas.height === 0) return false;

  const originalPixelRatio = renderer.getPixelRatio();
  const cssWidth = canvas.clientWidth || Math.round(canvas.width / originalPixelRatio);
  const cssHeight = canvas.clientHeight || Math.round(canvas.height / originalPixelRatio);
  if (cssWidth <= 0 || cssHeight <= 0) return false;

  const bufferWidth = cssWidth * originalPixelRatio;
  const bufferHeight = cssHeight * originalPixelRatio;
  // The cap applies in ALL conditions: when the initial buffer already
  // exceeds MAX_CAPTURE_DIMENSION the effective scale drops below 1 and
  // the capture is downscaled (aspect preserved, uniform factor).
  const effectiveScale = Math.min(
    scale,
    MAX_CAPTURE_DIMENSION / bufferWidth,
    MAX_CAPTURE_DIMENSION / bufferHeight,
  );
  // Resize decision is based on the final dimensions, not a percentage
  // tolerance: resize whenever the requested scale changes the output
  // size, and ALWAYS whenever the unscaled buffer would breach the cap
  // — even by a few pixels (e.g. an 8200px buffer at 1x, where
  // effectiveScale ≈ 0.999 would slip under any %-tolerance gate).
  const scaledWidth = Math.round(bufferWidth * effectiveScale);
  const scaledHeight = Math.round(bufferHeight * effectiveScale);
  const scaled =
    bufferWidth > MAX_CAPTURE_DIMENSION ||
    bufferHeight > MAX_CAPTURE_DIMENSION ||
    scaledWidth !== Math.round(bufferWidth) ||
    scaledHeight !== Math.round(bufferHeight);

  const renderLatest = () => {
    renderFrame();
  };

  let overlaysHidden = false;
  try {
    if (scaled) {
      let targetPixelRatio = originalPixelRatio * effectiveScale;
      // Float rounding must never push a rounded buffer dimension over
      // the cap — shrink the ratio until both rounded sizes fit.
      while (
        Math.round(cssWidth * targetPixelRatio) > MAX_CAPTURE_DIMENSION ||
        Math.round(cssHeight * targetPixelRatio) > MAX_CAPTURE_DIMENSION
      ) {
        targetPixelRatio *= 0.999;
      }
      renderer.setPixelRatio(targetPixelRatio);
      renderer.setSize(cssWidth, cssHeight, false);
    }
    // TASK034: hide editor overlays (selection box / gizmo) BEFORE the
    // forced latest-frame render, so the captured PNG is a clean scene
    // render. Restored in `finally` on every path (success or failure).
    if (setOverlaysVisible) {
      setOverlaysVisible(false);
      overlaysHidden = true;
    }
    // Guarantee the captured frame includes the latest scene state.
    renderLatest();
    const blob = await canvasToBlob(canvas);
    if (!blob || blob.type !== 'image/png') return false;
    downloadBlob(blob, filename);
    return true;
  } catch {
    return false;
  } finally {
    if (overlaysHidden) {
      try {
        setOverlaysVisible?.(true);
      } catch {
        // Overlay restore must never mask the capture outcome.
      }
    }
    if (scaled) {
      try {
        renderer.setPixelRatio(originalPixelRatio);
        renderer.setSize(cssWidth, cssHeight, false);
      } catch {
        // Renderer already gone; nothing meaningful left to restore.
      }
    }
    try {
      renderLatest();
    } catch {
      // Same as above — export outcome is already decided.
    }
  }
}
