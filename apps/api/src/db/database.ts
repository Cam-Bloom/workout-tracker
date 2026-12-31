import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core'
import type * as schema from './schema.ts'

/** Real Postgres and the small one for tests both fit this. */
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>
