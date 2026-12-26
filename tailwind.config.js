/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Vazirmatn', 'Tahoma', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#fdf6f1',
          100: '#f9e8dc',
          200: '#f2cdb4',
          300: '#eaa886',
          400: '#df7f5c',
          500: '#c85f3e',
          600: '#a8503c',
          700: '#8a3f32',
          800: '#6f352c',
          900: '#562b25',
        },
        sand: {
          50: '#fbf8f2',
          100: '#f6f1e8',
          200: '#ede3d3',
          300: '#dfd0b8',
        },
      },
      boxShadow: {
        panel: '0 10px 40px rgba(86, 52, 32, 0.10)',
        card: '0 4px 20px rgba(86, 52, 32, 0.08)',
      },
    },
  },
  plugins: [],
};
