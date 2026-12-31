import type { Session } from '@workout/shared'
import { beforeAll, expect, test } from 'vitest'
import { openPglite } from '../src/db/pglite.ts'
import { sets, user } from '../src/db/schema.ts'
import { readTraining } from '../src/training/read.ts'
import { saveSession, saveSettings, saveWorkout } from '../src/training/save.ts'
import { later, makeSession, makeSettings, makeWorkout } from './makeTraining.ts'

let db: Awaited<ReturnType<typeof openPglite>>
beforeAll(async () => {
  db = await openPglite()
  await db.insert(user).values(['me', 'them'].map((id) => ({ id, name: '', email: `${id}@example.com` })))
})

const readSession = async (id: string, userId = 'me') =>
  (await readTraining(db, userId)).sessions.find((session) => session.id === id)
const readWorkout = async (id: string, userId = 'me') =>
  (await readTraining(db, userId)).workouts.find((workout) => workout.id === id)

test('gives back exactly what was sent', async () => {
  const session = makeSession()
  const workout = makeWorkout({ fromPlan: 'full-body-2-1' })
  expect(await saveSession(db, 'me', session)).toBe('saved')
  expect(await saveWorkout(db, 'me', workout)).toBe('saved')
  expect(await readSession(session.id)).toEqual(session)
  expect(await readWorkout(workout.id)).toEqual(workout)
})

test('sending something twice only saves it once', async () => {
  const session = makeSession()
  await saveSession(db, 'me', session)
  const before = await db.$count(sets)
  expect(await saveSession(db, 'me', session)).toBe('already newer')
  expect(await db.$count(sets)).toBe(before)
})

test('the newest change wins, even if it gets here first', async () => {
  const session = makeSession()
  await saveSession(db, 'me', { ...session, name: 'Newest', updatedAt: later })
  expect(await saveSession(db, 'me', { ...session, name: 'Older' })).toBe('already newer')
  expect((await readSession(session.id))?.name).toBe('Newest')

  const workout = makeWorkout()
  await saveWorkout(db, 'me', { ...workout, name: 'Newest', updatedAt: later })
  expect(await saveWorkout(db, 'me', workout)).toBe('already newer')
  expect((await readWorkout(workout.id))?.name).toBe('Newest')
})

test('a set you took back is gone, and a new order is kept', async () => {
  const session = makeSession()
  await saveSession(db, 'me', session)
  const [squat, plank] = session.exercises as [Session['exercises'][number], Session['exercises'][number]]
  const changed = { ...session, updatedAt: later, exercises: [plank, { ...squat, logged: squat.logged.slice(0, 1) }] }
  expect(await saveSession(db, 'me', changed)).toBe('saved')
  expect(await readSession(session.id)).toEqual(changed)
})

test('deleted ones come back marked as deleted', async () => {
  const workout = makeWorkout()
  await saveWorkout(db, 'me', workout)
  await saveWorkout(db, 'me', { ...workout, deletedAt: later, updatedAt: later })
  expect((await readWorkout(workout.id))?.deletedAt).toBe(later)
})

test('someone else can’t read or change yours', async () => {
  const session = makeSession()
  const workout = makeWorkout()
  await saveSession(db, 'me', session)
  await saveWorkout(db, 'me', workout)
  expect(await saveSession(db, 'them', { ...session, name: 'Changed', updatedAt: later })).toBe('not yours')
  expect(await saveWorkout(db, 'them', { ...workout, name: 'Changed', updatedAt: later })).toBe('not yours')
  expect(await readSession(session.id)).toEqual(session)
  expect(await readWorkout(workout.id)).toEqual(workout)
  expect(await readTraining(db, 'them')).toEqual({ workouts: [], sessions: [], settings: null })
})

test('someone else can’t take one of your exercises or sets into their own', async () => {
  const mine = makeSession()
  await saveSession(db, 'me', mine)
  const theirs = makeSession()
  const [squat, ...rest] = theirs.exercises as [Session['exercises'][number]]
  const takesExercise = { ...theirs, exercises: [{ ...squat, id: mine.exercises[0]?.id ?? '' }, ...rest] }
  const takesSet = { ...theirs, exercises: [{ ...squat, logged: mine.exercises[0]?.logged ?? [] }, ...rest] }
  expect(await saveSession(db, 'them', takesExercise)).toBe('not yours')
  expect(await saveSession(db, 'them', takesSet)).toBe('not yours')
  expect(await readTraining(db, 'them')).toEqual({ workouts: [], sessions: [], settings: null })
  expect(await readSession(mine.id)).toEqual(mine)
})

test('keeps your newest settings, and they’re only yours', async () => {
  const settings = makeSettings({ updatedAt: later })
  expect((await readTraining(db, 'me')).settings).toBeNull()
  expect(await saveSettings(db, 'me', settings)).toBe('saved')
  expect(await saveSettings(db, 'me', makeSettings({ restSound: true }))).toBe('already newer')
  expect((await readTraining(db, 'me')).settings).toEqual(settings)
  expect((await readTraining(db, 'them')).settings).toBeNull()
})
