import { useSyncExternalStore } from 'react'

/**
 * Counts down to a time. It reads your phone's clock each time instead of counting,
 * so it's still right after your phone's been locked.
 */
export function useSecondsLeft(endsAt: number | undefined): number {
  const secondsLeft = () => (endsAt === undefined ? 0 : Math.max(0, Math.round((endsAt - Date.now()) / 1000)))
  return useSyncExternalStore(checkOften, secondsLeft)
}

/** Four times a second, so it never looks like it's skipped one. React only draws when the number changes. */
function checkOften(check: () => void) {
  const timer = setInterval(check, 250)
  return () => clearInterval(timer)
}
