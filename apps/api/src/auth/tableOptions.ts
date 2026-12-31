import type { BetterAuthOptions } from 'better-auth'

/** The settings that decide which tables Better Auth needs. */
export const tableOptions = {
  // On Vercel each copy of the API has its own memory, so tries are counted in the database.
  rateLimit: { storage: 'database' },
} satisfies BetterAuthOptions
