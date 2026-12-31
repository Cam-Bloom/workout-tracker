import 'fake-indexeddb/auto'
import type { Session, Workout } from '@workout/shared'
import { afterEach, expect, test, vi } from 'vitest'
import {
  changeSession,
  changeSessionAndWorkout,
  changeSettings,
  changeWorkout,
  readSession,
  readSessions,
  readSettings,
  readWorkout,
  readWorkouts,
  saveSession,
  saveWorkouts,
} from './storage'

const session: Session = {
  id: 'session-1',
  workoutId: null,
  name: 'Upper body 1',
  plannedFor: null,
  startedAt: '2027-01-04T18:00:00.000Z',
  finishedAt: null,
  updatedAt: '2027-01-04T18:00:00.000Z',
  deletedAt: null,
  exercises: [],
}

const workout: Workout = {
  id: 'workout-1',
  name: 'Upper body 1',
  position: 0,
  fromPlan: null,
  updatedAt: '2027-01-04T18:00:00.000Z',
  deletedAt: null,
  exercises: [],
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

/** Makes the phone's database go wrong the next time it's used. */
function breakNextTime(what: () => IDBTransaction) {
  return vi.spyOn(IDBDatabase.prototype, 'transaction').mockImplementationOnce(what)
}

const connectionLost = () => {
  throw new Error('Connection to Indexed Database server lost')
}

test('reads back what it saved, and saving again replaces it', async () => {
  await saveSession(session)
  await saveSession({ ...session, name: 'Legs 1' })
  expect(await readSession('session-1')).toEqual({ ...session, name: 'Legs 1' })
  expect(await readSessions()).toHaveLength(1)
})

test('keeps workouts and sessions apart', async () => {
  await saveSession(session)
  await saveWorkouts([workout, { ...workout, id: 'workout-2' }])
  expect(await readWorkouts()).toHaveLength(2)
  expect(await readSessions()).toHaveLength(1)
  expect(await readWorkout('workout-2')).toMatchObject({ id: 'workout-2' })
})

test('has nothing for an ID it doesn’t know', async () => {
  expect(await readSession('nope')).toBeUndefined()
})

test('tries again if the phone dropped the connection', async () => {
  breakNextTime(connectionLost)
  await saveSession({ ...session, id: 'second-try' })
  expect(await readSession('second-try')).toBeDefined()
})

test('tries again if the phone never answers', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const silent = { objectStore: () => ({ put() {}, transaction: silent }), abort() {} } as unknown as IDBTransaction
  breakNextTime(() => silent)
  const saving = saveSession({ ...session, id: 'after-waiting' })
  await vi.advanceTimersByTimeAsync(4000)
  await saving
  expect(await readSession('after-waiting')).toBeDefined()
})

test('says so if it still can’t save', async () => {
  breakNextTime(connectionLost).mockImplementationOnce(connectionLost)
  await expect(saveSession(session)).rejects.toThrow('Connection')
})

test('a save that took too long doesn’t go through later', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const letGo = await keepDatabaseBusy()
  const saving = expect(saveSession({ ...session, id: 'too-late' })).rejects.toThrow('too long')
  await vi.advanceTimersByTimeAsync(8000)
  await saving
  letGo()
  expect(await readSession('too-late')).toBeUndefined()
})

test('a change starts from the copy on the phone, not the one on screen', async () => {
  await saveSession(session)
  await Promise.all([
    changeSession('session-1', (saved) => ({ ...saved, name: `${saved.name}, then one` })),
    changeSession('session-1', (saved) => ({ ...saved, name: `${saved.name}, then two` })),
  ])
  expect(await readSession('session-1')).toMatchObject({ name: 'Upper body 1, then one, then two' })
})

test('times go forwards, even if the phone’s clock goes back', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: Date.parse('2027-01-04T17:50:00.000Z') })
  await saveSession({ ...session, updatedAt: '2027-01-04T18:00:00.000Z' })
  const changed = await changeSession('session-1', (saved, { now }) => ({ ...saved, updatedAt: now }))
  expect(changed.updatedAt).toBe('2027-01-04T18:00:00.001Z')
})

test('can’t change a workout that isn’t there', async () => {
  await expect(changeSession('nope', (saved) => saved)).rejects.toThrow('nope')
})

/** Holds the database, so nothing else can use it until you let go. */
async function keepDatabaseBusy() {
  const database = await new Promise<IDBDatabase>((resolve) => {
    const opening = indexedDB.open('workout-tracker')
    opening.onsuccess = () => resolve(opening.result)
  })
  const records = database.transaction('records', 'readwrite').objectStore('records')
  let busy = true
  const ask = () => {
    if (busy) records.get('anything').onsuccess = ask
  }
  ask()
  return () => {
    busy = false
  }
}

test('changing a saved workout keeps the rest of it, and gives it a new time', async () => {
  await saveWorkouts([workout])
  await changeWorkout('workout-1', (saved, { now }) => ({ ...saved, name: 'Upper body', updatedAt: now }))
  const changed = await readWorkout('workout-1')
  expect(changed).toMatchObject({ id: 'workout-1', name: 'Upper body', position: 0 })
  expect(changed && changed.updatedAt > workout.updatedAt).toBe(true)
})

test('changes a workout you’re doing and the one it came from together', async () => {
  await saveSession(session)
  await saveWorkouts([workout])
  const changed = await changeSessionAndWorkout(
    ['session-1', (saved) => ({ ...saved, name: 'Today' })],
    ['workout-1', (saved) => ({ ...saved, name: 'Every time' })],
  )
  expect(changed).toMatchObject({ session: { name: 'Today' }, workout: { name: 'Every time' } })
  expect(await readSession('session-1')).toEqual(changed.session)
  expect(await readWorkout('workout-1')).toEqual(changed.workout)
})

test('if one of the two can’t be saved, neither is', async () => {
  await saveSession(session)
  await saveWorkouts([workout])
  // A function can't be saved, so this goes wrong after the first one's been put in.
  const broken = { ...workout, name: () => 'Every time' } as unknown as Workout
  const both = changeSessionAndWorkout(
    ['session-1', (saved) => ({ ...saved, name: 'Today' })],
    ['workout-1', () => broken],
  )
  await expect(both).rejects.toThrow()
  expect(await readSession('session-1')).toEqual(session)
  expect(await readWorkout('workout-1')).toEqual(workout)
})

test('keeps your settings, and starts with the rest timer on', async () => {
  expect((await readSettings()).restStartsItself).toBe(true)
  const changed = await changeSettings({ restStartsItself: false })
  expect(await readSettings()).toEqual(changed)
  expect(changed.restStartsItself).toBe(false)
})
