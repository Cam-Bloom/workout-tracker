import { signOut, type Account } from '../account/signIn'
import { markSent, readAccount, readUnsent, saveAccount, saveFromAccount, type Training } from '../phone/storage'
import { Problem } from '../phone/useSave'
import { sendWhatsNew } from './keepSending'
import { setAccountState, SignedOut } from './state'

// Your phone and your account each have a copy of your training. This makes them the same.
// The API only keeps a copy if it's newer than its own, so it's safe to send things twice, or in any order.

/** Remembers who you are, then puts what's in your account and what's on the phone together. */
export async function startUsing(account: Account): Promise<void> {
  const before = await readAccount()
  if (before && before.id !== account.id) {
    await signOut()
    throw new Problem('That’s not the account this phone’s been using. To swap, sign out on the account page first.')
  }

  await saveAccount(account)
  setAccountState('fine')
  // You're signed in either way. If the signal's gone, your training's still safe on the phone.
  await getTraining().catch(console.error)
  void sendWhatsNew()
}

// With one bar of signal it can wait for ever, so it gives up and tries again later.
const LONGEST_WAIT = 20_000

async function askApi(address: string, options?: RequestInit): Promise<Response> {
  const response = await fetch(address, { ...options, signal: AbortSignal.timeout(LONGEST_WAIT) })
  if (response.status === 401) throw new SignedOut('You’ve been signed out')
  return response
}

/** Puts what's in your account on the phone. If the phone has something newer, it keeps that. Says if anything's new. */
export async function getTraining(): Promise<boolean> {
  const response = await askApi('/api/training')
  if (!response.ok) throw new Error(`Couldn't get your training: ${response.status}`)
  const training: Training = await response.json()
  return saveFromAccount(training)
}

/** Sends everything that's new or changed since it was last sent. */
export async function sendTraining(): Promise<void> {
  for (const unsent of await readUnsent()) {
    const { address, id, record } = unsent
    const response = await askApi(address, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(record),
    })
    if (response.ok) await markSent(unsent)
    // It doesn't want this one, but it might be fine with the rest.
    else if (response.status === 400 || response.status === 409) console.error('Refused', address, id)
    // It isn't working, so the rest wouldn't get through either.
    else throw new Error(`Couldn't send your training: ${response.status}`)
  }
}
