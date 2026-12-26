/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Vazirmatn', 'Tahoma', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Canonical DS v2 (Task 013) — cream canvas / white surfaces /
        // turquoise accent, mirrored from src/design-system/tokens.ts.
        // Legacy `roomora`/`ink` palettes removed in S3 (Task 017) after
        // the component migration; see docs/DESIGN-SYSTEM.md §5.
        canvas: '#f8f6f2',
        surface: { DEFAULT: '#ffffff', subtle: '#f2efe9', muted: '#ebe6dd' },
        line: { DEFAULT: '#e3ddd2', strong: '#cfc6b8' },
        accent: { DEFAULT: '#1b5c63', hover: '#154a50', soft: '#e6f0f1', border: '#b6d0d3' },
        terra: { DEFAULT: '#b56d45', soft: '#f7ece5' },
        inkWarm: { DEFAULT: '#1e1c19', secondary: '#5a554d', muted: '#847d73' },
        success: { DEFAULT: '#2a6f4e', soft: '#e7f3ec' },
        warning: { DEFAULT: '#8a560e', soft: '#fbf2e1' },
        danger: { DEFAULT: '#a63d35', soft: '#f9eae8' },
      },
      boxShadow: {
        // DS v2 warm shadows (canonical tokens.ts SHADOW) — additive.
        'warm-xs': '0 1px 2px rgba(30, 28, 25, 0.04)',
        'warm-sm': '0 2px 8px rgba(30, 28, 25, 0.05), 0 1px 2px rgba(30, 28, 25, 0.04)',
        'warm-md': '0 8px 24px rgba(30, 28, 25, 0.07), 0 2px 6px rgba(30, 28, 25, 0.04)',
        'warm-lg': '0 18px 44px rgba(30, 28, 25, 0.11), 0 4px 12px rgba(30, 28, 25, 0.05)',
        'warm-panel': '-6px 0 24px rgba(30, 28, 25, 0.04)',
      },
      borderRadius: {
        // DS v2 radii (sm/md/lg added; xl value kept until S3 migration)
        sm: '0.5rem',
        md: '0.75rem',
        lg: '1rem',
        xl: '0.875rem',
        '2xl': '1.25rem',
      },
    },
  },
  plugins: [],
};
