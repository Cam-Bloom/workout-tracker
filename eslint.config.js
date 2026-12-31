import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'

export default defineConfig([
  // design/ is the first look at the app. It's there to read, not to run.
  globalIgnores(['**/build', '**/dist', '**/.react-router', '**/.vercel', 'design']),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ['apps/web/**/*.tsx'],
    extends: [reactHooks.configs.flat.recommended],
  },
  {
    // The iPhone app will use these rules too, so they can't depend on anything in the web app.
    files: ['packages/rules/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['react', 'react-*', 'hono', 'drizzle-orm', 'node:*'] }],
      'no-restricted-globals': ['error', 'fetch', 'window', 'document', 'indexedDB', 'localStorage'],
    },
  },
])
