import { useSyncExternalStore } from 'react'

/**
 * How your account's doing.
 * - `fine`: it has everything, or it's still being sent
 * - `waiting`: something couldn't be sent, so it's only on your phone
 * - `signed out`: it doesn't know who you are any more, and nothing goes until you sign in again
 */
export type AccountState = 'fine' | 'waiting' | 'signed out'

/** The API said it doesn't know who you are. */
export class SignedOut extends Error {}

let state: AccountState = 'fine'
const listeners = new Set<() => void>()

export const accountState = () => state

export function setAccountState(now: AccountState) {
  state = now
  listeners.forEach((tell) => tell())
}

export function useAccountState(): AccountState {
  return useSyncExternalStore(listen, accountState)
}

function listen(tell: () => void): () => void {
  listeners.add(tell)
  return () => listeners.delete(tell)
}
