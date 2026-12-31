// The API on Vercel. Vercel looks for a file with this name that uses Hono directly, so both have to stay.
import { Hono } from 'hono'
import { createApi } from './api.ts'
import { createAuth } from './auth/auth.ts'
import { emailCode } from './auth/emailCode.ts'
import { openPostgres } from './db/postgres.ts'
import { readSettings } from './settings.ts'

const { databaseUrl, secret, email, google, hosts } = readSettings(process.env)
const db = openPostgres(databaseUrl)
const auth = createAuth(db, {
  hosts,
  secret,
  sendCode: (address, code) => emailCode(email, address, code),
  online: true,
  google,
})

export default new Hono().route('/', createApi(db, auth))
