import type { Account } from '../account/signIn'
import { markSent, readUnsent, saveAccount, saveFromAccount, type Training } from '../phone/storage'
import { sendWhatsNew } from './keepSending'

// Your phone and your account each have a copy of your training. This makes them the same.
// The API only keeps a copy if it's newer than its own, so it's safe to send things twice, or in any order.

/** Remembers who you are, then puts what's in your account and what's on the phone together. */
export async function startUsing(account: Account): Promise<void> {
  await saveAccount(account)
  // You're signed in either way. If the signal's gone, your training's still safe on the phone.
  await getTraining().catch(console.error)
  void sendWhatsNew()
}

// With one bar of signal it can wait for ever, so it gives up and tries again later.
const LONGEST_WAIT = 20_000

/** Puts what's in your account on the phone. If the phone has something newer, it keeps that. Says if anything's new. */
export async function getTraining(): Promise<boolean> {
  const response = await fetch('/api/training', { signal: AbortSignal.timeout(LONGEST_WAIT) })
  if (!response.ok) throw new Error(`Couldn't get your training: ${response.status}`)
  const training: Training = await response.json()
  return saveFromAccount(training)
}

/** Sends everything that's new or changed since it was last sent. */
export async function sendTraining(): Promise<void> {
  for (const { address, record } of await readUnsent()) {
    const response = await fetch(address, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(record),
      signal: AbortSignal.timeout(LONGEST_WAIT),
    })
    if (response.ok) await markSent(record)
    // It doesn't want this one, but it might be fine with the rest.
    else if (response.status === 400 || response.status === 409) console.error('Refused', address, record.id)
    // It isn't working, or you've been signed out. The rest wouldn't get through either.
    else throw new Error(`Couldn't send your training: ${response.status}`)
  }
}
