import { useSyncExternalStore } from 'react'
import { TextLink } from '../parts/buttons'
import { useAccountState } from './state'

/** One quiet line at the top of the home screen, if there's anything to say. Nothing here stops you training. */
export function OnlineLine({ signedIn }: { signedIn: boolean }) {
  const hasSignal = useSyncExternalStore(whenSignalChanges, () => navigator.onLine)
  const account = useAccountState()

  if (!hasSignal) return <p className="text-dim">No signal. You can still train.</p>
  if (!signedIn) return <TextLink to="/sign-in">Sign in</TextLink>
  if (account === 'signed out') return <TextLink to="/sign-in">Sign in again to save online</TextLink>
  return account === 'waiting' && <TextLink to="/not-sent">Not saved online yet</TextLink>
}

function whenSignalChanges(tell: () => void): () => void {
  window.addEventListener('online', tell)
  window.addEventListener('offline', tell)
  return () => {
    window.removeEventListener('online', tell)
    window.removeEventListener('offline', tell)
  }
}
