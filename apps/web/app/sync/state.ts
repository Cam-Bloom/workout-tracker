import { useSyncExternalStore } from 'react'

/** What's going on between your phone and your account. They're separate, so one can't undo another. */
export type AccountState = {
  /** The API doesn't know who you are any more, so nothing goes until you sign in again. Set each time it answers. */
  signedOut: boolean
  /** Something couldn't be sent, so it's only on your phone. Set each time we've tried to send. */
  waiting: boolean
  /** We've never managed to see what's in your account, so there might be more than what's on this phone. */
  couldntGet: boolean
}

let state: AccountState = { signedOut: false, waiting: false, couldntGet: false }
const listeners = new Set<() => void>()

export const accountState = () => state

export function setAccountState(changed: Partial<AccountState>) {
  state = { ...state, ...changed }
  listeners.forEach((tell) => tell())
}

export function useAccountState(): AccountState {
  return useSyncExternalStore(listen, accountState)
}

function listen(tell: () => void): () => void {
  listeners.add(tell)
  return () => listeners.delete(tell)
}
