import { Problem } from '../phone/useSave'

/** Who's signed in on this phone. It's kept here too, because with no signal we can't ask the API. */
export type Account = { id: string; email: string }

/** Emails you six numbers. */
export async function askForCode(email: string): Promise<void> {
  const response = await post('/api/auth/email-otp/send-verification-otp', { email, type: 'sign-in' })
  if (!response.ok) throw new Problem('That email doesn’t look right. Check it and try again.')
}

/** Signs you in. Your browser keeps the cookie, and sends it with everything after this. */
export async function signInWith(email: string, code: string): Promise<Account> {
  const response = await post('/api/auth/sign-in/email-otp', { email, otp: code })
  const answer: { code?: string; user?: Account } = await response.json()
  if (answer.user) return { id: answer.user.id, email: answer.user.email }

  if (answer.code === 'INVALID_OTP') throw new Problem('That’s not the code. Check it and try again.')
  throw new Problem('That code’s stopped working. Send a new one.')
}

async function post(address: string, body: object): Promise<Response> {
  const response = await fetch(address, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => {
    throw new Problem('You need signal to sign in. You can still train without it.')
  })
  if (response.status === 429) throw new Problem('That’s too many tries. Wait a minute, then try again.')
  if (response.status >= 500) throw new Problem('Signing in isn’t working right now. Try again later.')
  return response
}
