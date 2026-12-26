// ---------------------------------------------------------------------------
// Roomora Design System — tokens (Task 009)
// ---------------------------------------------------------------------------
// Typed source of truth for colours, spacing, radii, typography and shadows.
// Values MIRROR tailwind.config.js + src/index.css exactly (Task 009 added
// matching CSS custom properties under :root in index.css). Keep the three
// in sync: tokens.ts ↔ tailwind.config.js ↔ index.css :root vars.
// Full usage guide: docs/DESIGN-SYSTEM.md. Component primitives that
// consume these tokens live in src/components/ui.tsx.
// ---------------------------------------------------------------------------

export const COLOR = {
  /** app background / deepest surface */
  ink900: '#0b1220',
  ink800: '#111827',
  ink700: '#1f2937',
  ink600: '#374151',
  ink500: '#4b5563',
  ink400: '#9ca3af',
  /** brand (warm Persian orange) */
  brand50: '#fff7ed',
  brand100: '#ffedd5',
  brand200: '#fed7aa',
  brand300: '#fdba74',
  brand400: '#fb923c',
  brand500: '#f97316',
  brand600: '#ea580c',
  brand700: '#c2410c',
  brand800: '#9a3412',
  brand900: '#7c2d12',
  /** semantic */
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  textPrimary: '#f8fafc',
  /** slate-200 — body text on ink surfaces */
  textBody: '#e2e8f0',
  textMuted: '#94a3b8',
} as const;

/** 4px-based spacing rhythm (panels p-4, gaps gap-2/gap-3, sections space-y-4). */
export const SPACE = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
} as const;

export const RADIUS = {
  md: 8,
  lg: 12,
  xl: 14,
  '2xl': 20,
  full: 9999,
} as const;

export const FONT = {
  family: "'Vazirmatn', Tahoma, system-ui, sans-serif",
  /** UI labels */
  label: 12,
  /** panel/hint body */
  body: 13,
  /** section titles (bold) */
  title: 14,
  /** app/brand title (extrabold) */
  display: 16,
} as const;

export const SHADOW = {
  /** floating panels over the 3D viewport */
  panel: '0 10px 40px -12px rgba(0,0,0,0.45)',
  /** buttons/cards */
  soft: '0 2px 12px -4px rgba(0,0,0,0.25)',
} as const;

/** Layout constants shared by shell + panels. */
export const LAYOUT = {
  /** control sidebar width on lg+ (EditorPage) */
  sidebarWidth: 350,
  /** viewport height on small screens */
  viewportMobileVh: 46,
} as const;

export type ColorToken = keyof typeof COLOR;
