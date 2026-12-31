import { defineConfig, devices } from '@playwright/test'

const address = 'http://localhost:4173'

export default defineConfig({
  testDir: 'browser-tests',
  // A test left with .only would skip all the others, so that's an error on GitHub.
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: address, trace: 'retain-on-failure' },
  // Safari's engine is the closest thing to an iPhone that runs on a computer.
  projects: [
    { name: 'iphone', use: devices['iPhone SE (3rd gen)'] },
    { name: 'android', use: devices['Pixel 7'] },
  ],
  // Tests the built app, because the part that works with no signal only exists there.
  webServer: [
    { command: 'pnpm build && pnpm preview', url: address, reuseExistingServer: false },
    { command: 'pnpm --filter api for-browser-tests', url: 'http://localhost:3002/api/code-for/nobody', reuseExistingServer: false },
  ],
})
