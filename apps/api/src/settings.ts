import { z } from 'zod'

// These come from Vercel, never from the repo. docs/online.md says how to get each one.
const onVercel = z.object({
  DATABASE_URL: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().min(32),
  RESEND_API_KEY: z.string().min(1),
  EMAIL_FROM: z.string().min(1),
  // Only on the live address. Google needs to know it exactly, and every pull request gets a new one.
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  // Vercel fills these in by itself. Every pull request gets its own address.
  VERCEL_PROJECT_PRODUCTION_URL: z.string().optional(),
  VERCEL_BRANCH_URL: z.string().optional(),
  VERCEL_URL: z.string().optional(),
  /** Only if the app has an address Vercel doesn't list. Split them with commas, with no https://. */
  APP_HOSTS: z.string().optional(),
})

/** If one's missing it stops here and says which, instead of failing later when someone signs in. */
export function readSettings(source: Record<string, string | undefined>) {
  const settings = onVercel.parse(source)
  const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret } = settings
  const { VERCEL_PROJECT_PRODUCTION_URL, VERCEL_BRANCH_URL, VERCEL_URL, APP_HOSTS } = settings
  const hosts = [VERCEL_PROJECT_PRODUCTION_URL, VERCEL_BRANCH_URL, VERCEL_URL, ...(APP_HOSTS?.split(',') ?? [])]
  return {
    databaseUrl: settings.DATABASE_URL,
    secret: settings.BETTER_AUTH_SECRET,
    email: { apiKey: settings.RESEND_API_KEY, from: settings.EMAIL_FROM },
    google: clientId && clientSecret ? { clientId, clientSecret } : undefined,
    hosts: hosts.flatMap((host) => host?.trim() || []),
  }
}
