import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // Each file starts its own Postgres, which takes a second or two. One at a time is quicker than all at once.
    maxWorkers: 1,
    isolate: false,
    // Starting it can take longer than the usual 5 seconds if your computer's busy.
    hookTimeout: 30_000,
    testTimeout: 30_000,
  },
})
