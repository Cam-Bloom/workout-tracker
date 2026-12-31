import type { Config } from '@react-router/dev/config'
import { join } from 'node:path'
import { generateSW } from 'workbox-build'

export default {
  // One HTML file that runs in the browser. There's no server making pages,
  // so the app can open with no signal.
  ssr: false,
  // This runs last, once the HTML file's there to save.
  buildEnd: ({ reactRouterConfig }) => makeServiceWorker(join(reactRouterConfig.buildDirectory, 'client')),
} satisfies Config

/** Writes sw.js, which saves every file of the app on your phone the first time you open it. */
async function makeServiceWorker(folder: string) {
  const { warnings } = await generateSW({
    globDirectory: folder,
    globPatterns: ['**/*.{js,css,html,woff2,png,webmanifest}'],
    swDest: join(folder, 'sw.js'),
    inlineWorkboxRuntime: true,
    sourcemap: false,
    // Every address opens the same HTML file, except the API's.
    navigateFallback: '/index.html',
    navigateFallbackDenylist: [/^\/api\//],
    // The first visit is saved straight away. After that a new version waits, see serviceWorker.ts.
    clientsClaim: true,
    skipWaiting: false,
    cleanupOutdatedCaches: true,
    // These have a code in their name that changes when they do.
    dontCacheBustURLsMatching: /^assets\//,
  })
  // It only warns when it leaves a file out, and then the app wouldn't open with no signal.
  if (warnings.length > 0) throw new Error(warnings.join('\n'))
}
