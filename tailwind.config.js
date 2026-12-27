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
        // Canonical DS (Task 013; palette remapped Task 020 to Agent 4
        // sand/brand per PM decision) — mirrored from tokens.ts.
        // Legacy `roomora`/`ink` palettes removed in S3 (Task 017) after
        // the component migration; see docs/DESIGN-SYSTEM.md §5.
        canvas: '#f6f1e8',
        surface: { DEFAULT: '#fbf8f2', subtle: '#f6f1e8', muted: '#ede3d3' },
        line: { DEFAULT: '#dfd0b8', strong: '#d6bfa3' },
        accent: { DEFAULT: '#a8503c', hover: '#8a3f32', soft: '#fdf6f1', border: '#f2cdb4' },
        terra: { DEFAULT: '#c85f3e', soft: '#f9e8dc' },
        inkWarm: { DEFAULT: '#1e1c19', secondary: '#5a554d', muted: '#847d73' },
        success: { DEFAULT: '#2a6f4e', soft: '#e7f3ec' },
        warning: { DEFAULT: '#8a560e', soft: '#fbf2e1' },
        danger: { DEFAULT: '#a63d35', soft: '#f9eae8' },
      },
      boxShadow: {
        // DS v2 warm shadows (canonical tokens.ts SHADOW) — additive.
        'warm-xs': '0 1px 2px rgba(86, 52, 32, 0.05)',
        'warm-sm': '0 4px 20px rgba(86, 52, 32, 0.08)',
        'warm-md': '0 10px 40px rgba(86, 52, 32, 0.10)',
        'warm-lg': '0 18px 44px rgba(86, 52, 32, 0.13), 0 4px 12px rgba(86, 52, 32, 0.06)',
        'warm-panel': '0 10px 40px rgba(86, 52, 32, 0.08)',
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
