import { createMiddleware } from 'hono/factory'
import type { Auth } from './auth.ts'

/**
 * Stops anyone who isn't signed in. After it, `c.var.userId` is who's asking.
 * The phone says whose training it has. If that's not whose cookie this is, someone's signed in with the wrong account,
 * and one person's training would end up in another's.
 */
export function signedIn(auth: Auth) {
  return createMiddleware<{ Variables: { userId: string } }>(async (c, next) => {
    const { response: session, headers } = await auth.api.getSession({ headers: c.req.raw.headers, returnHeaders: true })
    const isTheirPhone = session?.user.id === c.req.header('x-account')
    if (!session || !isTheirPhone) return c.json({ error: 'signed out' }, 401)
    c.set('userId', session.user.id)
    await next()
    // About once a day there's a new cookie, which starts the 90 days again. Without this, the phone never gets it.
    for (const cookie of headers.getSetCookie()) c.header('set-cookie', cookie, { append: true })
  })
}
