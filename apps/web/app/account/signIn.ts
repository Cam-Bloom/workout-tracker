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

  if (answer.code === 'INVALID_OTP') throw new Problem('That’s not the code, or it’s been used. Check it, or send a new one.')
  throw new Problem('That code’s stopped working. Send a new one.')
}

/** Goes to Google. It sends you back to /signed-in, or here if something went wrong. */
export async function signInWithGoogle(): Promise<void> {
  const response = await post('/api/auth/sign-in/social', {
    provider: 'google',
    callbackURL: '/signed-in',
    errorCallbackURL: '/sign-in',
  })
  const { url }: { url?: string } = await response.json()
  if (!url) throw new Problem('Google isn’t working right now. Use your email instead.')
  window.location.assign(url)
}

/** Asks the API who's signed in. After Google, that's how we find out. */
export async function whoIsSignedIn(): Promise<Account | undefined> {
  const response = await fetch('/api/auth/get-session')
  const answer: { user: Account } | null = response.ok ? await response.json() : null
  return answer ? { id: answer.user.id, email: answer.user.email } : undefined
}

export async function signOut(): Promise<void> {
  await post('/api/auth/sign-out', {})
}

/** Deletes you and everything in your account. The API only does it if you signed in just before. */
export async function deleteAccount(): Promise<void> {
  const response = await post('/api/auth/delete-user', {})
  // You've only just signed in, so if it doesn't know you, you're already deleted. The last answer must've got lost.
  if (response.status === 401) return
  if (!response.ok) throw new Problem('That didn’t work, and your account’s still there. Send a new code and try again.')
}

async function post(address: string, body: object): Promise<Response> {
  const response = await fetch(address, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => {
    throw new Problem('You need signal for that. You can still train without it.')
  })
  if (response.status === 429) throw new Problem('That’s too many tries. Wait a while, then try again.')
  if (response.status >= 500) throw new Problem('That isn’t working right now. Try again later.')
  return response
}
