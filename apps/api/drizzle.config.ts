import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  casing: 'snake_case',
  // Only `db:migrate` needs this. docs/online.md says where it comes from.
  dbCredentials: { url: process.env.DATABASE_MIGRATION_URL ?? '' },
})
