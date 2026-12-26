/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Vazirmatn', 'Tahoma', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#fdf8f3',
          100: '#faf0e6',
          500: '#b07d4f',
          600: '#96683f',
          700: '#7a5334',
          900: '#3d2a1a',
        },
      },
    },
  },
  plugins: [],
};
