import { attachDatabasePool } from '@vercel/functions'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema.ts'

/** The real database, on Supabase. */
export function openPostgres(url: string) {
  const client = postgres(url, {
    ssl: 'require',
    // Supabase shares a few connections between everyone, so each query can land on a different one.
    // These two need the same one every time.
    prepare: false,
    max_pipeline: 1,
    // Each copy of the API only needs one, and gives it back when it's quiet.
    max: 1,
    idle_timeout: 5,
    connect_timeout: 10,
  })
  // Closes it before Vercel pauses the API. Otherwise it'd stay open, and there are only so many.
  attachDatabasePool(client)
  return drizzle(client, { schema, casing: 'snake_case' })
}
