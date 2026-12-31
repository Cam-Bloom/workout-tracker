import { defineConfig } from 'vitest/config'

// Separate from vite.config.ts, because React Router's plugin doesn't work inside tests.
export default defineConfig({
  test: { include: ['app/**/*.test.{ts,tsx}'] },
})
