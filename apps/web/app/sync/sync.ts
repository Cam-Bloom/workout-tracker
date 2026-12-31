import { signOut, type Account } from '../account/signIn'
import { hasSeenAccount, markSent, readAccount, readUnsent, saveAccount, saveFromAccount, type Training } from '../phone/storage'
import { Problem } from '../phone/useSave'
import { sendWhatsNew } from './keepSending'
import { setAccountState } from './state'

// Your phone and your account each have a copy of your training. This makes them the same.
// The API only keeps a copy if it's newer than its own, so it's safe to send things twice, or in any order.

/** Remembers who you are, then puts what's in your account and what's on the phone together. */
export async function startUsing(account: Account): Promise<void> {
  const before = await readAccount()
  if (before && before.id !== account.id) {
    await signOut()
    const why =
      before.email === account.email
        ? 'Your old account was deleted, so this is a new one. To use it'
        : 'That’s not the account this phone’s been using. To swap'
    throw new Problem(`${why}, sign out on the account page first.`)
  }

  await saveAccount(account)
  setAccountState({ signedOut: false })
  // You're signed in either way. If the signal's gone, your training's still safe on the phone.
  await getTraining().catch(console.error)
  void sendWhatsNew()
}

// With one bar of signal it can wait for ever, so it gives up and tries again later.
const LONGEST_WAIT = 20_000

async function askApi(address: string, account: Account | undefined, options?: RequestInit): Promise<Response> {
  const response = await fetch(address, {
    ...options,
    // The cookie could be someone else's, if they signed in here by mistake. The API says no if it isn't this one's.
    headers: { 'content-type': 'application/json', 'x-account': account?.id ?? '' },
    signal: AbortSignal.timeout(LONGEST_WAIT),
  })
  // If the API's broken, that doesn't tell us either way.
  if (response.status < 500) setAccountState({ signedOut: response.status === 401 })
  if (response.status === 401) throw new Error('You’ve been signed out')
  return response
}

/** Puts what's in your account on the phone. If the phone has something newer, it keeps that. Says if anything's new. */
export async function getTraining(): Promise<boolean> {
  const account = await readAccount()
  if (!account) return false
  try {
    const response = await askApi('/api/training', account)
    if (!response.ok) throw new Error(`Couldn't get your training: ${response.status}`)
    const training: Training = await response.json()
    const isNew = await saveFromAccount(account.id, training)
    setAccountState({ couldntGet: false })
    return isNew
  } catch (error) {
    setAccountState({ couldntGet: !(await hasSeenAccount()) })
    throw error
  }
}

/** Sends everything that's new or changed since it was last sent. */
export async function sendTraining(): Promise<void> {
  // This has to come before the list, so everything in the list is this person's.
  const account = await readAccount()
  for (const unsent of await readUnsent()) {
    // Someone else could've signed in while the last one was sending. The rest isn't theirs.
    if ((await readAccount())?.id !== account?.id) return
    const { address, id, record } = unsent
    const response = await askApi(address, account, {
      method: 'PUT',
      body: JSON.stringify(record),
    })
    if (response.ok) await markSent(unsent)
    // It doesn't want this one, but it might be fine with the rest.
    else if (response.status === 400 || response.status === 409) console.error('Refused', address, id)
    // It isn't working, so the rest wouldn't get through either.
    else throw new Error(`Couldn't send your training: ${response.status}`)
  }
}
