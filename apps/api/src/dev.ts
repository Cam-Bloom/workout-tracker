// The API on your own computer. It needs no accounts or keys, and sign-in codes show up in the terminal.
import { serve } from '@hono/node-server'
import { createApi } from './api.ts'
import { createAuth } from './auth/auth.ts'
import { openPglite } from './db/pglite.ts'

const db = await openPglite('.pglite')
const auth = createAuth(db, {
  hosts: ['localhost:5173'],
  secret: 'only for your own computer, never the live one',
  sendCode: async (email, code) => console.log(`The code for ${email} is ${code}`),
})

serve({ fetch: createApi(db, auth).fetch, port: 3001 }, () => console.log('The API is on http://localhost:3001'))
