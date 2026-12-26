import { describe, expect, it } from 'vitest';
import { ACCENT, RADIUS, SEMANTIC, SHADOW, SURFACE, TERRA, TEXT_INK } from '../tokens';

// Task 013 — lock the canonical DS v2 palette (cream / white / turquoise).
// Values originate from the Task 011 @theme palette; tailwind.config.js and
// index.css :root vars must mirror these exactly (checked in review).

describe('canonical Design System tokens (DS v2)', () => {
  it('uses cream canvas with white surfaces', () => {
    expect(SURFACE.canvas).toBe('#f8f6f2');
    expect(SURFACE.surface).toBe('#ffffff');
    expect(SURFACE.border).toBe('#e3ddd2');
  });

  it('uses the deep turquoise accent and warm ink text', () => {
    expect(ACCENT.DEFAULT).toBe('#1b5c63');
    expect(ACCENT.hover).toBe('#154a50');
    expect(ACCENT.soft).toBe('#e6f0f1');
    expect(TEXT_INK.primary).toBe('#1e1c19');
    expect(TERRA.DEFAULT).toBe('#b56d45');
  });

  it('keeps semantic colours and warm shadows coherent', () => {
    expect(SEMANTIC.success).toBe('#2a6f4e');
    expect(SEMANTIC.danger).toBe('#a63d35');
    expect(SHADOW.panel).toContain('rgba(30, 28, 25');
    expect(RADIUS.xl).toBe(22);
  });
});
