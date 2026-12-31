import { fileURLToPath } from 'node:url'
import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'
import { migrate } from 'drizzle-orm/pglite/migrator'
import * as schema from './schema.ts'

const migrationsFolder = fileURLToPath(new URL('../../drizzle', import.meta.url))

/** Postgres inside Node, for tests and your own computer. With no folder it's only in memory. */
export async function openPglite(folder?: string) {
  const db = drizzle(await PGlite.create(folder), { schema, casing: 'snake_case' })
  await migrate(db, { migrationsFolder })
  return db
}
