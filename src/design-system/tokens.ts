// ---------------------------------------------------------------------------
// Roomora Design System — canonical tokens (Task 013, DS v2)
// ---------------------------------------------------------------------------
// Single source of truth, adopted from the Task 011 UI refinement palette
// (moh branch @theme) and translated to this repo's Tailwind v3 setup:
// cream canvas, white surfaces, deep turquoise (فیروزه‌ای) accent.
// Values MUST stay identical in tailwind.config.js and the :root vars in
// src/index.css. Guide + legacy-dark mapping: docs/DESIGN-SYSTEM.md.
// Component migration to these tokens happens stage-by-stage per
// docs/INTEGRATION-EXECUTION-PLAN.md §6 (S3) — legacy `ink`/`roomora`
// Tailwind colours remain defined until their last consumer migrates.
// ---------------------------------------------------------------------------

/** Warm architectural neutrals (cream / white surfaces). */
export const SURFACE = {
  /** app canvas background — کرم */
  canvas: '#f8f6f2',
  /** cards / panels — سفید */
  surface: '#ffffff',
  surfaceSubtle: '#f2efe9',
  surfaceMuted: '#ebe6dd',
  border: '#e3ddd2',
  borderStrong: '#cfc6b8',
} as const;

/** Text on cream/white surfaces (warm ink, not slate). */
export const TEXT_INK = {
  primary: '#1e1c19',
  secondary: '#5a554d',
  muted: '#847d73',
} as const;

/** Primary accent — deep turquoise / فیروزه‌ای تیره. */
export const ACCENT = {
  DEFAULT: '#1b5c63',
  hover: '#154a50',
  soft: '#e6f0f1',
  border: '#b6d0d3',
} as const;

/** Secondary warm accent (sparingly: highlights, selected-object hints). */
export const TERRA = {
  DEFAULT: '#b56d45',
  soft: '#f7ece5',
} as const;

export const SEMANTIC = {
  success: '#2a6f4e',
  successSoft: '#e7f3ec',
  warning: '#8a560e', // darkened from palette #9e6514 in S3 for AA contrast on soft bg (5.53:1)
  warningSoft: '#fbf2e1',
  danger: '#a63d35',
  dangerSoft: '#f9eae8',
} as const;

/** 4px-based spacing rhythm (panels p-4, gaps gap-2/gap-3, sections space-y-4). */
export const SPACE = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, '2xl': 24 } as const;

export const RADIUS = { sm: 8, md: 12, lg: 16, xl: 22, full: 9999 } as const;

export const FONT = {
  family: "'Vazirmatn', Tahoma, system-ui, sans-serif",
  label: 12,
  body: 13,
  title: 14,
  display: 16,
} as const;

/** Warm-tinted elevation (from the 011 @theme shadows). */
export const SHADOW = {
  xs: '0 1px 2px rgba(30, 28, 25, 0.04)',
  sm: '0 2px 8px rgba(30, 28, 25, 0.05), 0 1px 2px rgba(30, 28, 25, 0.04)',
  md: '0 8px 24px rgba(30, 28, 25, 0.07), 0 2px 6px rgba(30, 28, 25, 0.04)',
  lg: '0 18px 44px rgba(30, 28, 25, 0.11), 0 4px 12px rgba(30, 28, 25, 0.05)',
  panel: '-6px 0 24px rgba(30, 28, 25, 0.04)',
} as const;

/** Layout constants shared by shell + panels. */
export const LAYOUT = {
  sidebarWidth: 350,
  viewportMobileVh: 46,
} as const;

/**
 * @deprecated Legacy dark palette (Task 001/009). Retained only as the S3
 * migration mapping source — do not use in new code. See DESIGN-SYSTEM.md.
 */
export const LEGACY_DARK = {
  appBg: '#0b1220', // → SURFACE.canvas
  panelBg: '#111827', // → SURFACE.surface
  brand: '#f97316', // → ACCENT.DEFAULT
} as const;
