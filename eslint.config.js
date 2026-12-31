import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // design/ is the first look at the app. It's there to read, not to run.
  globalIgnores(['**/build', '**/dist', '**/.react-router', 'design']),
  js.configs.recommended,
])
