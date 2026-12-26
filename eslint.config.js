import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

// ESLint 9 flat config — Roomora foundation (Task 001)
// TypeScript checks run separately via `npm run typecheck` (tsc --noEmit, strict).
export default tseslint.config(
  { ignores: ['dist', 'node_modules', '.cache'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // Warn (not error) so data/constants modules may also export values.
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
);
