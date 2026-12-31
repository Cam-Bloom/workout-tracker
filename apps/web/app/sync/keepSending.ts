import { afterEverySave, readAccount, readUnsent } from '../phone/storage'
import { sendTraining } from './sync'

/** Sends what's new after every save, when the signal comes back, and when you open the app or come back to it. */
export function keepSending(): () => void {
  const send = () => void sendWhatsNew()
  const onChange = () => document.visibilityState === 'visible' && send()
  afterEverySave(send)
  window.addEventListener('online', send)
  document.addEventListener('visibilitychange', onChange)
  send()
  return () => {
    window.removeEventListener('online', send)
    document.removeEventListener('visibilitychange', onChange)
  }
}

let sending: Promise<void> | undefined
let moreToSend = false

/** One go at a time. If you log another set while it's sending, that one goes straight after. */
export function sendWhatsNew(): Promise<void> {
  moreToSend = true
  sending ??= sendUntilDone().finally(() => (sending = undefined))
  return sending
}

async function sendUntilDone() {
  try {
    while (moreToSend) {
      moreToSend = false
      if (!(await readAccount())) return
      await sendTraining()
    }
    setWaiting((await readUnsent()).length > 0)
  } catch (error) {
    // It's still on the phone, and the next save or the signal coming back tries again.
    console.error(error)
    setWaiting(true)
  }
}

let waiting = false
const listeners = new Set<() => void>()

/** Whether anything's only on your phone, because it couldn't be sent. */
export const isWaiting = () => waiting

function setWaiting(now: boolean) {
  waiting = now
  listeners.forEach((tell) => tell())
}

export function whenWaitingChanges(tell: () => void): () => void {
  listeners.add(tell)
  return () => listeners.delete(tell)
}
