import { sql } from 'drizzle-orm'
import { beforeAll, expect, test } from 'vitest'
import { openPglite } from '../src/db/pglite.ts'
import * as schema from '../src/db/schema.ts'

let db: Awaited<ReturnType<typeof openPglite>>
beforeAll(async () => {
  db = await openPglite()
})

test('every table is locked, so Supabase can’t open one to the internet', async () => {
  const { rows } = await db.execute(sql`select tablename, rowsecurity from pg_tables where schemaname = 'public'`)
  expect(rows.length).toBeGreaterThanOrEqual(10)
  expect(rows.filter((table) => !table.rowsecurity)).toEqual([])
})

test('deleting an account deletes all of its training, and nobody else’s', async () => {
  const now = '2027-01-04T18:00:00.000Z'
  for (const [userId, digit] of [['leaving', '1'], ['staying', '2']] as const) {
    const id = `${digit.repeat(8)}-1111-4111-8111-111111111111`
    const plan = { exerciseId: 'back-squat', position: 0, sets: 3, min: 5, max: 8, restSeconds: 180 }
    await db.insert(schema.user).values({ id: userId, name: '', email: `${userId}@example.com` })
    await db.insert(schema.workouts).values({ id, userId, name: 'Legs', position: 0, updatedAt: now })
    await db.insert(schema.workoutExercises).values({ id, workoutId: id, ...plan })
    await db.insert(schema.sessions).values({ id, userId, name: 'Legs', startedAt: now, updatedAt: now })
    await db.insert(schema.sessionExercises).values({ id, sessionId: id, skipped: false, ...plan })
    await db.insert(schema.sets).values({ id, sessionExerciseId: id, position: 0, kg: 62.5, reps: 8, loggedAt: now })
  }

  await db.delete(schema.user).where(sql`id = 'leaving'`)
  const left = await Promise.all(
    [schema.workouts, schema.workoutExercises, schema.sessions, schema.sessionExercises, schema.sets].map((t) => db.$count(t)),
  )
  expect(left).toEqual([1, 1, 1, 1, 1])
  expect(await db.select().from(schema.sets)).toMatchObject([{ kg: 62.5, loggedAt: now }])
})
