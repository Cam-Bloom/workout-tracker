import { createMiddleware } from 'hono/factory'
import type { Auth } from './auth.ts'

/** Stops anyone who isn't signed in. After it, `c.var.userId` is who's asking. */
export function signedIn(auth: Auth) {
  return createMiddleware<{ Variables: { userId: string } }>(async (c, next) => {
    const session = await auth.api.getSession({ headers: c.req.raw.headers })
    if (!session) return c.json({ error: 'signed out' }, 401)
    c.set('userId', session.user.id)
    await next()
  })
}
