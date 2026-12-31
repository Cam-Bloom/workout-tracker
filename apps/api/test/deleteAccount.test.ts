import { beforeEach, expect, test, vi } from 'vitest'
import * as schema from '../src/db/schema.ts'
import { makeSession, makeSettings, makeWorkout } from './makeTraining.ts'
import { startApi } from './testApi.ts'

let api: Awaited<ReturnType<typeof startApi>>
beforeEach(async () => {
  api = await startApi()
})

const { user, account, session, workouts, workoutExercises, sessions, sessionExercises, sets, settings } = schema
const everyTable = { user, account, session, workouts, workoutExercises, sessions, sessionExercises, sets, settings }

async function countRows() {
  const counts: Record<string, number> = {}
  for (const [name, table] of Object.entries(everyTable)) counts[name] = await api.db.$count(table)
  return counts
}

async function signInAndTrain(email: string) {
  const cookie = await api.signIn(email)
  await api.request('/workouts', { method: 'PUT', body: makeWorkout(), cookie })
  await api.request('/sessions', { method: 'PUT', body: makeSession(), cookie })
  await api.request('/settings', { method: 'PUT', body: makeSettings(), cookie })
  return cookie
}

const deleteMe = (cookie: string) => api.request('/auth/delete-user', { method: 'POST', body: {}, cookie })

test('deleting your account deletes everything in it, and nobody else’s', async () => {
  await signInAndTrain('alex@example.com')
  const justAlex = await countRows()
  const cookie = await signInAndTrain('sam@example.com')
  expect((await countRows()).sets).toBeGreaterThan(justAlex.sets!)
  expect(justAlex.settings).toBe(1)

  expect((await deleteMe(cookie)).status).toBe(200)
  expect(await countRows()).toEqual(justAlex)
  expect((await api.request('/training', { cookie })).status).toBe(401)
})

test('you can’t if you signed in more than 10 minutes ago', async () => {
  const cookie = await signInAndTrain('sam@example.com')
  const before = await countRows()
  vi.useFakeTimers({ now: Date.now() + 11 * 60 * 1000, toFake: ['Date'] })
  try {
    expect((await deleteMe(cookie)).status).toBe(400)
  } finally {
    vi.useRealTimers()
  }
  expect(await countRows()).toEqual(before)
})
