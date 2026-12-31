import { Hono } from 'hono'
import type { Auth } from './auth/auth.ts'

/** Every address the API answers. */
export function createApi(auth: Auth) {
  return new Hono().basePath('/api').all('/auth/*', (c) => auth.handler(c.req.raw))
}
