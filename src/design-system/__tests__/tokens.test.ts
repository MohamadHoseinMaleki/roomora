import { describe, expect, it } from 'vitest';
import { ACCENT, RADIUS, SEMANTIC, SHADOW, SURFACE, TERRA, TEXT_INK } from '../tokens';

// Task 013 — lock the canonical DS palette. Task 020 remapped values to
// Agent 4 sand/brand (PM decision); token NAMES/contracts unchanged.
// Values originate from the Task 011 @theme palette; tailwind.config.js and
// index.css :root vars must mirror these exactly (checked in review).

describe('canonical Design System tokens (DS v2)', () => {
  it('uses warm sand canvas with near-white surfaces', () => {
    expect(SURFACE.canvas).toBe('#f6f1e8');
    expect(SURFACE.surface).toBe('#fbf8f2');
    expect(SURFACE.border).toBe('#dfd0b8');
  });

  it('uses the terracotta accent and warm ink text', () => {
    expect(ACCENT.DEFAULT).toBe('#a8503c');
    expect(ACCENT.hover).toBe('#8a3f32');
    expect(ACCENT.soft).toBe('#fdf6f1');
    expect(TEXT_INK.primary).toBe('#1e1c19');
    expect(TERRA.DEFAULT).toBe('#c85f3e');
  });

  it('keeps semantic colours and warm shadows coherent', () => {
    expect(SEMANTIC.success).toBe('#2a6f4e');
    expect(SEMANTIC.danger).toBe('#a63d35');
    expect(SHADOW.panel).toContain('rgba(86, 52, 32');
    expect(RADIUS.xl).toBe(22);
  });
});
