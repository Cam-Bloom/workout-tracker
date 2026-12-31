import { afterEverySave, readAccount } from '../phone/storage'
import { sendTraining } from './sync'

/** Sends what's new after every save, when the signal comes back, and when you open the app or come back to it. */
export function keepSending(): () => void {
  const onChange = () => document.visibilityState === 'visible' && sendWhatsNew()
  afterEverySave(sendWhatsNew)
  window.addEventListener('online', sendWhatsNew)
  document.addEventListener('visibilitychange', onChange)
  sendWhatsNew()
  return () => {
    window.removeEventListener('online', sendWhatsNew)
    document.removeEventListener('visibilitychange', onChange)
  }
}

let sending = false
let moreToSend = false

/** One go at a time. If you log another set while it's sending, that one goes straight after. */
export function sendWhatsNew() {
  moreToSend = true
  if (!sending) void sendUntilDone()
}

async function sendUntilDone() {
  sending = true
  try {
    while (moreToSend) {
      moreToSend = false
      if (await readAccount()) await sendTraining()
    }
  } catch (error) {
    // It's still on the phone, and the next save or the signal coming back tries again.
    console.error(error)
  } finally {
    sending = false
  }
}
