// @vitest-environment jsdom
// Task 026 (S6 Commit C) — ExportModal PNG path: honest disabled state
// without an engine, quality selection, and success only after a real
// capture through the canvas bridge (fake renderer, real bridge code).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { WebGLRenderer } from 'three';
import { canvasBridge } from '@/scene/canvasBridge';
import { ExportModal } from '../modals/ExportModal';

function installFakeRenderer() {
  let pr = 1;
  const prHistory: number[] = [pr];
  const canvas = {
    width: 800,
    height: 600,
    clientWidth: 800,
    clientHeight: 600,
    toBlob(cb: (blob: Blob | null) => void) {
      cb(new Blob(['png'], { type: 'image/png' }));
    },
  };
  const renderer = {
    domElement: canvas,
    getPixelRatio: () => pr,
    setPixelRatio: (v: number) => {
      pr = v;
      prHistory.push(v);
      canvas.width = Math.round(800 * pr);
      canvas.height = Math.round(600 * pr);
    },
    setSize: (w: number, h: number) => {
      canvas.width = Math.round(w * pr);
      canvas.height = Math.round(h * pr);
    },
  };
  canvasBridge.renderer = renderer as unknown as WebGLRenderer;
  canvasBridge.renderFrame = () => undefined;
  return { prHistory, getPr: () => pr };
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  (URL as unknown as { createObjectURL: unknown }).createObjectURL = vi.fn(() => 'blob:fake');
  (URL as unknown as { revokeObjectURL: unknown }).revokeObjectURL = vi.fn(() => undefined);
});

afterEach(() => {
  cleanup();
  canvasBridge.renderer = null;
  canvasBridge.renderFrame = null;
  vi.restoreAllMocks();
});

describe('ExportModal PNG (Commit C)', () => {
  it('disables PNG export honestly when the 3D engine is not connected', () => {
    canvasBridge.renderer = null;
    render(<ExportModal open onClose={() => undefined} />);
    const button = screen.getByText('خروجی تصویر (PNG)').closest('button');
    expect(button?.disabled).toBe(true);
    expect(screen.getByText('در انتظار نمای سه‌بعدی')).toBeTruthy();
  });

  it('exports at the selected 3x quality and claims success only after capture', async () => {
    const fake = installFakeRenderer();
    render(<ExportModal open onClose={() => undefined} />);

    const scale3 = screen.getByText('۳ برابر');
    fireEvent.click(scale3);
    expect(scale3.getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(screen.getByText('خروجی تصویر (PNG)'));
    expect(await screen.findByText('تصویر صحنه سه‌بعدی دانلود شد.')).toBeTruthy();
    expect(Math.max(...fake.prHistory)).toBe(3); // captured at 3x…
    expect(fake.getPr()).toBe(1); // …and restored afterwards
  });
});
