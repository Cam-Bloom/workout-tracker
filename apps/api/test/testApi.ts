import { createApi } from '../src/api.ts'
import { createAuth } from '../src/auth/auth.ts'
import { openPglite } from '../src/db/pglite.ts'

type Options = { method?: string; body?: unknown; cookie?: string; account?: string; from?: string }

/** The whole API with an empty database, and the codes it would have emailed. */
export async function startApi({ online = false, emailWorks = true } = {}) {
  const app = `${online ? 'https' : 'http'}://localhost:5173`
  const codes = new Map<string, string>()
  /** Whose cookie it is. The phone says who it thinks it is, so these requests do too. */
  const accounts = new Map<string, string>()
  const db = await openPglite()
  const auth = createAuth(db, {
    hosts: ['localhost:5173'],
    secret: 'only for tests, and at least 32 letters',
    sendCode: async (email, code) => {
      if (!emailWorks) throw new Error('Resend couldn’t send a code')
      codes.set(email, code)
    },
    online,
    google: { clientId: 'our-id', clientSecret: 'our-secret' },
  })
  const api = createApi(db, auth)

  function request(path: string, { method = 'GET', body, cookie = '', account = accounts.get(cookie) ?? '', from = app }: Options = {}) {
    const headers = {
      host: 'localhost:5173',
      origin: from,
      cookie,
      'x-account': account,
      'content-type': 'application/json',
      'x-forwarded-for': '203.0.113.1',
    }
    return api.request(`${app}/api${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined })
  }

  async function askForCode(email: string): Promise<string> {
    await request('/auth/email-otp/send-verification-otp', { method: 'POST', body: { email, type: 'sign-in' } })
    return codes.get(email) ?? ''
  }

  const useCode = (email: string, otp: string) =>
    request('/auth/sign-in/email-otp', { method: 'POST', body: { email, otp } })

  /** Gives back the cookie that shows who you are. */
  async function signIn(email: string): Promise<string> {
    const response = await useCode(email, await askForCode(email))
    const cookie = response.headers.getSetCookie().map((cookie) => cookie.split(';')[0]).join('; ')
    const { user } = (await response.json()) as { user: { id: string } }
    accounts.set(cookie, user.id)
    return cookie
  }

  return { db, codes, request, askForCode, useCode, signIn }
}
