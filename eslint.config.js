import js from '@eslint/js'
import globals from 'globals'
import playwright from 'eslint-plugin-playwright'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores([
    'node_modules',
    'playwright-report',
    'test-results',
    'blob-report',
    'all-blob-reports',
  ]),
  {
    files: ['**/*.ts'],
    extends: [js.configs.recommended, tseslint.configs.strict, tseslint.configs.stylistic],
    languageOptions: {
      ecmaVersion: 2023,
      globals: {
        ...globals.node,
        ...globals.browser,
      },
    },
  },
  {
    files: ['tests/**/*.ts', 'src/fixtures/test.ts'],
    extends: [playwright.configs['flat/recommended']],
    rules: {
      // Playwright types value-less auto fixtures as `void`.
      '@typescript-eslint/no-invalid-void-type': 'off',
      // Page objects wrap assertions in expectXxx() helper methods.
      'playwright/expect-expect': ['warn', { assertFunctionPatterns: ['^expect'] }],
    },
  },
])
