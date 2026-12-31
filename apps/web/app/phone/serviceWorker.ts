// A service worker is a small script the browser keeps running for a website. Ours (sw.js, written by the build)
// saves the app's files on your phone and hands them back, so the app opens with no signal.

/** Starts it. A new version of the app downloads by itself, then waits for `switchToNewVersion`. */
export async function startServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  try {
    const registration = await navigator.serviceWorker.register('/sw.js')
    // From the Home Screen the app can stay open for days, so look for a new version when you come back to it.
    document.addEventListener('visibilitychange', () => {
      const noSignal = () => undefined
      if (document.visibilityState === 'visible') registration.update().catch(noSignal)
    })
  } catch (error) {
    // The app still works, it just can't open with no signal.
    console.error(error)
  }
}

/**
 * Changes to the new version, if one was waiting when you got here. It reloads the page, so don’t use it during a workout.
 * One that arrives later waits for next time, so the page never reloads while you’re reading it.
 */
export async function switchToNewVersion() {
  const registration = await navigator.serviceWorker?.getRegistration()
  if (!registration?.waiting) return
  navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true })
  registration.waiting.postMessage({ type: 'SKIP_WAITING' })
}
