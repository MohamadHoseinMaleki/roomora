// ---------------------------------------------------------------------------
// Roomora Design System — canonical tokens (Task 013, DS v2)
// ---------------------------------------------------------------------------
// Single source of truth, adopted from the Task 011 UI refinement palette
// (moh branch @theme) and translated to this repo's Tailwind v3 setup:
// (Task 020: palette adopted from Agent 4's sand/brand theme per PM
// decision — warm sand surfaces + terracotta accent; turquoise retired.)
// Values MUST stay identical in tailwind.config.js and the :root vars in
// src/index.css. Guide + legacy-dark mapping: docs/DESIGN-SYSTEM.md.
// Component migration to these tokens happens stage-by-stage per
// docs/INTEGRATION-EXECUTION-PLAN.md §6 (S3) — legacy `ink`/`roomora`
// Tailwind colours remain defined until their last consumer migrates.
// ---------------------------------------------------------------------------

/** Warm architectural neutrals (cream / white surfaces). */
export const SURFACE = {
  /** app canvas background — شن گرم روشن (agent4 sand-100, Task 020) */
  canvas: '#f6f1e8',
  /** app chrome / panels — شن بسیار روشن (agent4 sand-50) */
  surface: '#fbf8f2',
  surfaceSubtle: '#f6f1e8',
  surfaceMuted: '#ede3d3',
  border: '#dfd0b8',
  borderStrong: '#d6bfa3',
} as const;

/** Text on cream/white surfaces (warm ink, not slate). */
export const TEXT_INK = {
  primary: '#1e1c19',
  secondary: '#5a554d',
  muted: '#847d73',
} as const;

/** Primary accent — terracotta (agent4 brand-600, Task 020).
 * hover uses brand-700 #8a3f32 (darker than agent4's brand-500 hover)
 * so white button text stays AA (5.4:1+), per S3 darkening precedent. */
export const ACCENT = {
  DEFAULT: '#a8503c',
  hover: '#8a3f32',
  soft: '#fdf6f1',
  border: '#f2cdb4',
} as const;

/** Secondary warm accent (sparingly: highlights, selected-object hints). */
export const TERRA = {
  DEFAULT: '#c85f3e',
  soft: '#f9e8dc',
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
  xs: '0 1px 2px rgba(86, 52, 32, 0.05)',
  sm: '0 4px 20px rgba(86, 52, 32, 0.08)',
  md: '0 10px 40px rgba(86, 52, 32, 0.10)',
  lg: '0 18px 44px rgba(86, 52, 32, 0.13), 0 4px 12px rgba(86, 52, 32, 0.06)',
  panel: '0 10px 40px rgba(86, 52, 32, 0.08)',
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
