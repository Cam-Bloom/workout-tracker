import { drizzleAdapter } from '@better-auth/drizzle-adapter'
import { betterAuth } from 'better-auth'
import { APIError, createAuthMiddleware } from 'better-auth/api'
import { emailOTP } from 'better-auth/plugins/email-otp'
import type { Database } from '../db/database.ts'
import * as schema from '../db/schema.ts'
import { tableOptions } from './tableOptions.ts'

export type AuthSettings = {
  /** The addresses the app is opened on, like "localhost:5173". Any other gets an error. */
  hosts: string[]
  /** Signs the sign-in cookies. Anyone who has it can sign in as anyone, so the live one's never in the repo. */
  secret: string
  /** Emails the code. Tests pass in one that only remembers it. */
  sendCode: (email: string, code: string) => Promise<void>
  /** Turns on the limit on tries, and only sends cookies over https. */
  online?: boolean
  /** Without it, signing in with Google is off. */
  google?: { clientId: string; clientSecret: string } | undefined
}

const MINUTE = 60
const DAY = 24 * 60 * MINUTE

export function createAuth(db: Database, { hosts, secret, sendCode, online = false, google }: AuthSettings) {
  // If an email can't be sent, Better Auth logs it and then says it was. This remembers which ones weren't.
  const notSent = new WeakSet<Request>()

  return betterAuth({
    rateLimit: {
      ...tableOptions.rateLimit,
      enabled: online,
      // For each internet address. Better Auth's own limit is 3 a minute, which is enough to send a whole day's emails.
      // The hour starts again with each code.
      customRules: { '/email-otp/send-verification-otp': { window: 60 * MINUTE, max: 10 } },
    },
    // These send codes too, for apps with passwords. Leaving them on would be a way round the limit.
    disabledPaths: ['/email-otp/request-password-reset', '/forget-password/email-otp'],
    secret,
    database: drizzleAdapter(db, { provider: 'pg', schema, transaction: true }),
    baseURL: { allowedHosts: hosts, protocol: online ? 'https' : 'http' },
    // Long enough that a few weeks off doesn't sign you out. It starts again each time you use the app.
    // You can only delete your account in the first 10 minutes, so the app asks for a new code before it does.
    session: { expiresIn: 90 * DAY, freshAge: 10 * MINUTE },
    // The database deletes your training with you.
    user: { deleteUser: { enabled: true } },
    // Better Auth turns this check off in tests unless you ask for it.
    advanced: { disableOriginCheck: false },
    socialProviders: google ? { google } : {},
    hooks: {
      // Runs after everything Better Auth answers, and can change the answer.
      after: createAuthMiddleware(async ({ request }) => {
        if (request && notSent.has(request)) throw new APIError('SERVICE_UNAVAILABLE')
      }),
    },
    plugins: [
      emailOTP({
        expiresIn: 5 * MINUTE,
        allowedAttempts: 3,
        storeOTP: 'hashed',
        sendVerificationOTP: async ({ email, otp }, context) => {
          try {
            await sendCode(email, otp)
          } catch (error) {
            if (context?.request) notSent.add(context.request)
            throw error
          }
        },
      }),
    ],
  })
}

export type Auth = ReturnType<typeof createAuth>
