import { defineConfig } from 'vitest/config';
import { fileURLToPath, URL } from 'node:url';

// Unit tests (Task 009) run in Node: store slices, validation and the
// persistence adapter seam are DOM-free by design (localStorage probe
// falls back to memory). Browser/E2E smokes remain manual (see docs).
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    environment: 'node',
  },
});
