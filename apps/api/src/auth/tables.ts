// Only for `pnpm db:sign-in-tables`, which writes auth-schema.ts from this. The API uses auth.ts.
import { betterAuth } from 'better-auth'
import { emailOTP } from 'better-auth/plugins/email-otp'
import { tableOptions } from './tableOptions.ts'

export const auth = betterAuth({ ...tableOptions, plugins: [emailOTP({ sendVerificationOTP: async () => {} })] })
