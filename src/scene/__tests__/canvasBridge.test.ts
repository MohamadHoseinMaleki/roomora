// @vitest-environment jsdom
// Task 026 (S6 Commit C) — canvasBridge PNG capture contract, tested
// against a fake renderer: honest false on every failure path, explicit
// render-before-capture, 1x/2x/3x scaling with exact restoration, and
// the 8192px dimension cap. (Real WebGL capture is browser-QA'd.)
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { WebGLRenderer } from 'three';
import { canvasBridge, exportCanvasPNG } from '../canvasBridge';

interface FakeOptions {
  cssWidth?: number;
  cssHeight?: number;
  pixelRatio?: number;
  blob?: Blob | null;
  renderThrows?: boolean;
}

function makeFakeRenderer(opts: FakeOptions = {}) {
  const layoutW = opts.cssWidth ?? 800;
  const layoutH = opts.cssHeight ?? 600;
  let pr = opts.pixelRatio ?? 1;
  let drawW = layoutW;
  let drawH = layoutH;
  const calls: string[] = [];
  const captureSizes: { w: number; h: number }[] = [];
  const prHistory: number[] = [pr];

  const canvas = {
    width: 0,
    height: 0,
    clientWidth: layoutW,
    clientHeight: layoutH,
    toBlob(cb: (blob: Blob | null) => void) {
      calls.push('toBlob');
      captureSizes.push({ w: canvas.width, h: canvas.height });
      cb(opts.blob === undefined ? new Blob(['png'], { type: 'image/png' }) : opts.blob);
    },
  };
  const syncSize = () => {
    canvas.width = Math.round(drawW * pr);
    canvas.height = Math.round(drawH * pr);
  };
  syncSize();

  const renderer = {
    domElement: canvas,
    getPixelRatio: () => pr,
    setPixelRatio: (v: number) => {
      pr = v;
      prHistory.push(v);
      syncSize();
    },
    setSize: (w: number, h: number) => {
      calls.push(`setSize:${w}x${h}`);
      drawW = w;
      drawH = h;
      syncSize();
    },
  };

  const renderFrame = () => {
    calls.push('render');
    if (opts.renderThrows) throw new Error('GL context lost (simulated)');
  };

  return { canvas, renderer, renderFrame, calls, captureSizes, prHistory, getPr: () => pr };
}

function installFake(opts: FakeOptions = {}) {
  const fake = makeFakeRenderer(opts);
  canvasBridge.renderer = fake.renderer as unknown as WebGLRenderer;
  canvasBridge.renderFrame = fake.renderFrame;
  return fake;
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  (URL as unknown as { createObjectURL: unknown }).createObjectURL = vi.fn(() => 'blob:fake');
  (URL as unknown as { revokeObjectURL: unknown }).revokeObjectURL = vi.fn(() => undefined);
});

afterEach(() => {
  canvasBridge.renderer = null;
  canvasBridge.renderFrame = null;
  canvasBridge.resetView = null;
  canvasBridge.setOverlaysVisible = null;
  vi.restoreAllMocks();
});

describe('exportCanvasPNG — availability & honesty', () => {
  it('resolves false when no renderer is registered', async () => {
    canvasBridge.renderer = null;
    await expect(exportCanvasPNG('x.png')).resolves.toBe(false);
  });

  it('resolves false for a zero-size canvas', async () => {
    installFake({ cssWidth: 0, cssHeight: 0 });
    await expect(exportCanvasPNG('x.png')).resolves.toBe(false);
  });

  it('resolves false (and restores the renderer) when the blob is null', async () => {
    const fake = installFake({ blob: null });
    await expect(exportCanvasPNG('x.png', 2)).resolves.toBe(false);
    expect(fake.getPr()).toBe(1);
    expect(fake.canvas.width).toBe(800);
    expect((URL as unknown as { createObjectURL: ReturnType<typeof vi.fn> }).createObjectURL).not.toHaveBeenCalled();
  });

  it('resolves false for a non-PNG blob', async () => {
    const fake = installFake({ blob: new Blob(['jpg'], { type: 'image/jpeg' }) });
    await expect(exportCanvasPNG('x.png', 2)).resolves.toBe(false);
    expect(fake.getPr()).toBe(1);
    expect(fake.canvas.width).toBe(800);
  });

  it('resolves false when the explicit render throws, still restoring pixel ratio', async () => {
    const fake = installFake({ renderThrows: true });
    await expect(exportCanvasPNG('x.png', 2)).resolves.toBe(false);
    expect(fake.getPr()).toBe(1);
    expect(fake.canvas.width).toBe(800);
  });
});

describe('exportCanvasPNG — capture behaviour', () => {
  it('1x captures at native buffer size, rendering latest frame first', async () => {
    const fake = installFake({ pixelRatio: 2 });
    const ok = await exportCanvasPNG('shot.png', 1);
    expect(ok).toBe(true);
    expect(fake.captureSizes).toEqual([{ w: 1600, h: 1200 }]); // css 800x600 @ pr2
    expect(fake.calls[0]).toBe('render'); // latest frame forced before capture
    expect(fake.calls.indexOf('render')).toBeLessThan(fake.calls.indexOf('toBlob'));
    expect(fake.calls.some((c) => c.startsWith('setSize'))).toBe(false); // untouched at 1x
    expect(fake.getPr()).toBe(2);
  });

  it('2x/3x scale the capture buffer and restore exactly afterwards', async () => {
    const fake = installFake();
    await expect(exportCanvasPNG('shot.png', 2)).resolves.toBe(true);
    expect(fake.captureSizes[0]).toEqual({ w: 1600, h: 1200 });
    expect(Math.max(...fake.prHistory)).toBe(2);
    expect(fake.getPr()).toBe(1);
    expect(fake.canvas.width).toBe(800);

    const fake3 = installFake();
    await expect(exportCanvasPNG('shot.png', 3)).resolves.toBe(true);
    expect(fake3.captureSizes[0]).toEqual({ w: 2400, h: 1800 });
    expect(fake3.getPr()).toBe(1);
    expect(fake3.canvas.width).toBe(800);
    // A fresh frame is rendered after restore so the screen is never stale.
    expect(fake3.calls.filter((c) => c === 'render').length).toBeGreaterThanOrEqual(2);
  });

  it('clamps the effective scale to the 8192px dimension cap', async () => {
    const fake = installFake({ cssWidth: 4000, cssHeight: 1000 });
    await expect(exportCanvasPNG('big.png', 3)).resolves.toBe(true);
    const size = fake.captureSizes[0];
    expect(size.w).toBeLessThanOrEqual(8192);
    expect(size.w).toBeGreaterThan(8000);
    expect(size.w / size.h).toBeCloseTo(4, 1); // aspect preserved
    expect(fake.getPr()).toBe(1);
  });
});

// Task 027 (Commit C final QA fix): renderFrame is mandatory, and the
// 8192px cap is absolute — including downscaling an oversized buffer.
describe('final QA hardening (Task 027)', () => {
  it('refuses capture when renderFrame is missing: no toBlob, no download, renderer untouched', async () => {
    const fake = installFake();
    canvasBridge.renderFrame = null; // renderer present, latest-frame guarantee absent

    await expect(exportCanvasPNG('x.png', 2)).resolves.toBe(false);
    expect(fake.calls).not.toContain('toBlob');
    expect((URL as unknown as { createObjectURL: ReturnType<typeof vi.fn> }).createObjectURL).not.toHaveBeenCalled();
    expect(fake.prHistory).toEqual([1]); // never resized
    expect(fake.canvas.width).toBe(800);
  });

  it('downscales an oversized initial buffer (>8192px) at 1x and preserves aspect', async () => {
    const fake = installFake({ cssWidth: 12000, cssHeight: 3000 });
    await expect(exportCanvasPNG('huge.png', 1)).resolves.toBe(true);
    const size = fake.captureSizes[0];
    expect(size.w).toBeLessThanOrEqual(8192);
    expect(size.h).toBeLessThanOrEqual(8192);
    expect(size.w).toBeCloseTo(8192, 0);
    expect(size.w / size.h).toBeCloseTo(12000 / 3000, 2); // aspect preserved
    // Fully restored afterwards.
    expect(fake.getPr()).toBe(1);
    expect(fake.canvas.width).toBe(12000);
    expect(fake.canvas.height).toBe(3000);
  });

  it('still caps at 8192 when an oversized buffer is requested at 3x', async () => {
    const fake = installFake({ cssWidth: 12000, cssHeight: 3000 });
    await expect(exportCanvasPNG('huge.png', 3)).resolves.toBe(true);
    const size = fake.captureSizes[0];
    expect(size.w).toBeLessThanOrEqual(8192);
    expect(size.h).toBeLessThanOrEqual(8192);
    expect(size.w / size.h).toBeCloseTo(4, 2);
    expect(fake.getPr()).toBe(1);
    expect(fake.canvas.width).toBe(12000);
  });

  it('restores pixel ratio and size after a failed oversized capture', async () => {
    const fake = installFake({ cssWidth: 12000, cssHeight: 3000, blob: null });
    await expect(exportCanvasPNG('huge.png', 1)).resolves.toBe(false);
    expect(fake.captureSizes[0].w).toBeLessThanOrEqual(8192); // attempt itself was capped
    expect(fake.getPr()).toBe(1);
    expect(fake.canvas.width).toBe(12000);
    expect(fake.canvas.height).toBe(3000);
    expect((URL as unknown as { createObjectURL: ReturnType<typeof vi.fn> }).createObjectURL).not.toHaveBeenCalled();
  });
});

// Task 028 (absolute cap boundary): an 8200px buffer at 1x has
// effectiveScale ≈ 0.999, which a %-tolerance resize gate would skip —
// the resize decision must be dimension-based so the cap is absolute.
describe('absolute cap boundary (Task 028)', () => {
  it('resizes an 8200x4000 buffer at 1x: capture within 8192, aspect preserved, fully restored', async () => {
    const fake = installFake({ cssWidth: 8200, cssHeight: 4000 });
    await expect(exportCanvasPNG('boundary.png', 1)).resolves.toBe(true);
    const size = fake.captureSizes[0];
    expect(size.w).toBeLessThanOrEqual(8192);
    expect(size.h).toBeLessThanOrEqual(8192);
    expect(size.w).toBe(8192);
    expect(size.w).not.toBe(8200); // resize actually happened (old gate skipped it)
    expect(fake.prHistory.length).toBeGreaterThan(1);
    expect(size.w / size.h).toBeCloseTo(8200 / 4000, 2); // aspect preserved
    // Original size and pixel ratio restored after export.
    expect(fake.getPr()).toBe(1);
    expect(fake.canvas.width).toBe(8200);
    expect(fake.canvas.height).toBe(4000);
  });

  it('still caps an 8200x4000 buffer when 3x is requested', async () => {
    const fake = installFake({ cssWidth: 8200, cssHeight: 4000 });
    await expect(exportCanvasPNG('boundary.png', 3)).resolves.toBe(true);
    const size = fake.captureSizes[0];
    expect(size.w).toBeLessThanOrEqual(8192);
    expect(size.h).toBeLessThanOrEqual(8192);
    expect(size.w).toBe(8192);
    expect(size.w / size.h).toBeCloseTo(8200 / 4000, 2);
    expect(fake.getPr()).toBe(1);
    expect(fake.canvas.width).toBe(8200);
    expect(fake.canvas.height).toBe(4000);
  });

  it('restores size and pixel ratio after a failed boundary capture', async () => {
    const fake = installFake({ cssWidth: 8200, cssHeight: 4000, blob: null });
    await expect(exportCanvasPNG('boundary.png', 1)).resolves.toBe(false);
    expect(fake.captureSizes[0].w).toBeLessThanOrEqual(8192); // attempt itself was capped
    expect(fake.captureSizes[0].h).toBeLessThanOrEqual(8192);
    expect(fake.getPr()).toBe(1);
    expect(fake.canvas.width).toBe(8200);
    expect(fake.canvas.height).toBe(4000);
    expect((URL as unknown as { createObjectURL: ReturnType<typeof vi.fn> }).createObjectURL).not.toHaveBeenCalled();
  });
});

// Task 034 — editor overlays (selection box / gizmo) must be hidden
// around the capture render and restored on EVERY path, so exported
// PNGs are clean scene renders. The registration stays optional:
// without it, capture still works exactly as before (TASK026–028).
describe('editor overlays around capture (Task 034)', () => {
  function installOverlayRecorder(fake: ReturnType<typeof makeFakeRenderer>) {
    canvasBridge.setOverlaysVisible = (visible: boolean) => {
      fake.calls.push(`overlays:${visible}`);
    };
  }

  it('hides overlays before the capture render and restores them after (1x)', async () => {
    const fake = installFake();
    installOverlayRecorder(fake);
    await expect(exportCanvasPNG('clean.png', 1)).resolves.toBe(true);
    const hide = fake.calls.indexOf('overlays:false');
    const render = fake.calls.indexOf('render');
    const blob = fake.calls.indexOf('toBlob');
    const show = fake.calls.indexOf('overlays:true');
    expect(hide).toBeGreaterThanOrEqual(0);
    expect(hide).toBeLessThan(render); // hidden before the forced latest-frame render
    expect(render).toBeLessThan(blob); // latest frame rendered before capture
    expect(show).toBeGreaterThan(blob); // restored after capture
    expect(fake.calls[fake.calls.length - 1]).toBe('render'); // viewport re-rendered clean state last
  });

  it('hides and restores overlays at 2x with pixel ratio restored', async () => {
    const fake = installFake();
    installOverlayRecorder(fake);
    await expect(exportCanvasPNG('clean2x.png', 2)).resolves.toBe(true);
    expect(fake.captureSizes).toEqual([{ w: 1600, h: 1200 }]);
    expect(fake.calls).toContain('overlays:false');
    expect(fake.calls).toContain('overlays:true');
    expect(fake.getPr()).toBe(1);
  });

  it('restores overlays when the capture fails (null blob)', async () => {
    const fake = installFake({ blob: null });
    installOverlayRecorder(fake);
    await expect(exportCanvasPNG('fail.png', 2)).resolves.toBe(false);
    expect(fake.calls).toContain('overlays:false');
    expect(fake.calls).toContain('overlays:true');
    expect(fake.getPr()).toBe(1);
  });

  it('restores overlays when the forced render throws', async () => {
    const fake = installFake({ renderThrows: true });
    installOverlayRecorder(fake);
    await expect(exportCanvasPNG('fail2.png', 2)).resolves.toBe(false);
    expect(fake.calls).toContain('overlays:false');
    expect(fake.calls).toContain('overlays:true');
    expect(fake.getPr()).toBe(1);
  });

  it('still captures when no overlay registration exists (optional bridge half)', async () => {
    const fake = installFake();
    canvasBridge.setOverlaysVisible = null;
    await expect(exportCanvasPNG('plain.png', 1)).resolves.toBe(true);
    expect(fake.captureSizes).toEqual([{ w: 800, h: 600 }]);
  });
});
