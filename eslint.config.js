import js from '@eslint/js';
import { importX } from 'eslint-plugin-import-x';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'node_modules'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { 'import-x': importX },
    rules: {
      // No circular dependencies (CLAUDE.md sec. 4).
      'import-x/no-cycle': 'error',
      // Colors come only from the theme (web.md 7.1): no hex, rgb or hsl literals in code.
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[value=/^#([0-9a-fA-F]{3,8})$/]',
          message: 'Do not hard-code colors. Use the theme (src/theme).',
        },
        {
          selector: 'Literal[value=/^(rgb|rgba|hsl|hsla)\\(/]',
          message: 'Do not hard-code colors. Use the theme (src/theme).',
        },
      ],
      // The business timezone comes from the backend (CLAUDE.md sec. 5.8).
      'no-restricted-properties': [
        'error',
        { object: 'Date', property: 'now', message: 'Time logic lives on the backend.' },
      ],
    },
  },
  {
    // The theme's starting values and the test setup are the only places colors are written down.
    files: ['src/theme/palette.ts', 'src/**/*.spec.{ts,tsx}'],
    rules: { 'no-restricted-syntax': 'off' },
  },
);
