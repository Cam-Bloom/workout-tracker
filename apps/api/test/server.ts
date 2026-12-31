// The real API, for the web app's browser tests. It starts with an empty database, and keeps nothing when it stops.
import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { createApi } from '../src/api.ts'
import { createAuth } from '../src/auth/auth.ts'
import { openPglite } from '../src/db/pglite.ts'

const codes = new Map<string, string>()
const db = await openPglite()
const auth = createAuth(db, {
  hosts: ['localhost:4173'],
  secret: 'only for tests, and at least 32 letters',
  sendCode: async (email, code) => void codes.set(email, code),
})

const app = new Hono()
  // Only here, never in the real one. The tests can't read an email.
  .get('/api/code-for/:email', (c) => c.text(codes.get(c.req.param('email')) ?? ''))
  .route('/', createApi(db, auth))

serve({ fetch: app.fetch, port: 3002 })
