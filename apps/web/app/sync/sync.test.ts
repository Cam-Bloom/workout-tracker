import 'fake-indexeddb/auto'
import type { Session, Workout } from '@workout/shared'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import {
  afterEverySave,
  changeSession,
  changeSettings,
  clearPhone,
  markSent,
  readAccount,
  readSession,
  readSettings,
  readUnsent,
  readWorkout,
  saveAccount,
  saveSession,
  saveWorkouts,
  type Training,
} from '../phone/storage'
import { sendWhatsNew } from './keepSending'
import { accountState } from './state'
import { getTraining, sendTraining, startUsing } from './sync'

const monday = '2027-01-04T18:00:00.000Z'
const tuesday = '2027-01-05T18:00:00.000Z'

const workout: Workout = {
  id: 'legs',
  name: 'Legs',
  position: 0,
  fromPlan: null,
  updatedAt: monday,
  deletedAt: null,
  exercises: [],
}

const set = { id: 'set-1', position: 0, targetKg: 60, targetReps: 5, targetSeconds: null, kg: 60, reps: 5, seconds: null, loggedAt: monday }
const line = { id: 'line-1', exerciseId: 'back-squat', sets: 3, min: 5, max: 8, restSeconds: 180, skipped: false, swappedFrom: null }

const session: Session = {
  id: 'monday',
  workoutId: 'legs',
  name: 'Legs',
  plannedFor: null,
  startedAt: monday,
  finishedAt: monday,
  updatedAt: monday,
  deletedAt: null,
  exercises: [{ ...line, logged: [set] }],
}

/** An account that keeps the newest of everything it's sent, like the API. `refuse` makes it say no. */
function pretendAccount(training: Training = { workouts: [], sessions: [], settings: null }, refuse: Record<string, number> = {}) {
  const sent: string[] = []
  vi.stubGlobal('fetch', async (address: string, options?: RequestInit) => {
    if (options?.method !== 'PUT') return Response.json(training)
    const id = address === '/api/settings' ? 'settings' : JSON.parse(String(options.body)).id
    sent.push(id)
    return Response.json({}, { status: refuse[id] ?? 200 })
  })
  return sent
}

beforeEach(async () => {
  // Every test starts with nothing on the phone.
  const { clear, createStore } = await import('idb-keyval')
  await clear(createStore('workout-tracker', 'records'))
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(async () => {
  afterEverySave(() => {})
  // startUsing doesn't wait for its sending to finish, and it'd carry on into the next test.
  await sendWhatsNew()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test('sends everything once, and then only what’s changed', async () => {
  await saveWorkouts([workout])
  await saveSession(session)
  const sent = pretendAccount()
  await sendTraining()
  await sendTraining()
  expect(sent).toEqual(['legs', 'monday'])

  await changeSession('monday', (saved) => ({ ...saved, updatedAt: tuesday }))
  await sendTraining()
  expect(sent).toEqual(['legs', 'monday', 'monday'])
})

test('doesn’t send what was never worth keeping, but does send something you delete later', async () => {
  await saveSession({ ...session, id: 'nothing-logged', exercises: [{ ...line, logged: [] }] })
  await saveWorkouts([workout, { ...workout, id: 'deleted', deletedAt: monday }])
  const sent = pretendAccount()
  await sendTraining()
  expect(sent).toEqual(['legs'])

  await saveWorkouts([{ ...workout, deletedAt: tuesday, updatedAt: tuesday }])
  await sendTraining()
  expect(sent).toEqual(['legs', 'legs'])
})

test('one that’s refused doesn’t hold up the rest', async () => {
  await saveWorkouts([workout])
  await saveSession(session)
  expect(pretendAccount(undefined, { legs: 409 })).toEqual([])
  await sendTraining()
  expect((await readUnsent()).map(({ id }) => id)).toEqual(['legs'])
})

test('stops if you’ve been signed out, and still has everything to send', async () => {
  await saveWorkouts([workout])
  await saveSession(session)
  const sent = pretendAccount(undefined, { legs: 401 })
  await expect(sendTraining()).rejects.toThrow('signed out')
  expect(sent).toEqual(['legs'])
  expect(await readUnsent()).toHaveLength(2)
})

test('keeps the newest of each, wherever it was', async () => {
  await saveAccount({ id: 'me', email: 'me@example.com' })
  const newerHere = { ...workout, name: 'Changed on the phone', updatedAt: tuesday }
  await saveWorkouts([newerHere])
  await saveSession(session)
  const newerThere = { ...session, name: 'Changed on another phone', updatedAt: tuesday }
  pretendAccount({ workouts: [workout], sessions: [newerThere, { ...session, id: 'only-in-account' }], settings: null })

  await getTraining()
  expect(await readWorkout('legs')).toEqual(newerHere)
  expect(await readSession('monday')).toEqual(newerThere)
  expect(await readSession('only-in-account')).toBeDefined()
  expect((await readUnsent()).map(({ id }) => id)).toEqual(['legs'])
})

test('sends by itself after every save, once you’re signed in', async () => {
  const sent = pretendAccount()
  afterEverySave(sendWhatsNew)
  await saveWorkouts([workout])
  await new Promise((resolve) => setTimeout(resolve, 50))
  expect(sent).toEqual([])

  await saveAccount({ id: 'me', email: 'me@example.com' })
  await saveSession(session)
  await vi.waitFor(() => expect(sent).toEqual(['legs', 'monday']))
})

test('something saved while it’s sending goes straight after', async () => {
  await saveAccount({ id: 'me', email: 'me@example.com' })
  const sent: string[] = []
  let finishFirst = () => {}
  vi.stubGlobal('fetch', async (_address: string, options: RequestInit) => {
    sent.push(JSON.parse(String(options.body)).updatedAt)
    if (sent.length === 1) await new Promise<void>((resolve) => (finishFirst = resolve))
    return Response.json({})
  })
  afterEverySave(sendWhatsNew)
  await saveSession(session)
  await vi.waitFor(() => expect(sent).toEqual([monday]))

  await changeSession('monday', (saved) => ({ ...saved, updatedAt: tuesday }))
  finishFirst()
  await vi.waitFor(() => expect(sent).toEqual([monday, tuesday]))
  await vi.waitFor(async () => expect(await readUnsent()).toEqual([]))
})

test('knows when something’s only on the phone', async () => {
  await saveAccount({ id: 'me', email: 'me@example.com' })
  await saveSession(session)
  vi.stubGlobal('fetch', () => Promise.reject(new TypeError('No signal')))
  await sendWhatsNew()
  expect(accountState().waiting).toBe(true)

  pretendAccount()
  await sendWhatsNew()
  expect(accountState().waiting).toBe(false)
})

test('someone else can’t sign in on a phone with your training on it', async () => {
  await saveSession(session)
  pretendAccount()
  await startUsing({ id: 'me', email: 'me@example.com' })
  await expect(startUsing({ id: 'them', email: 'them@example.com' })).rejects.toThrow('not the account')
  // You deleted it on another phone, then signed in again with the same email.
  await expect(startUsing({ id: 'new', email: 'me@example.com' })).rejects.toThrow('was deleted')
  expect((await readAccount())?.id).toBe('me')
})

test('says you’re signed out until you sign in again, even if there’s nothing to send', async () => {
  await saveAccount({ id: 'me', email: 'me@example.com' })
  await saveSession(session)
  pretendAccount(undefined, { monday: 401 })
  await sendWhatsNew()
  expect(accountState().signedOut).toBe(true)

  await markSent({ id: session.id, address: '/api/sessions', record: session })
  await sendWhatsNew()
  expect(accountState().signedOut).toBe(true)

  pretendAccount()
  await startUsing({ id: 'me', email: 'me@example.com' })
  expect(accountState().signedOut).toBe(false)
})

test('settings go to your account once you’ve changed them, and come back on another phone', async () => {
  await saveAccount({ id: 'me', email: 'me@example.com' })
  const sent = pretendAccount()
  await sendTraining()
  expect(sent).toEqual([])
  const changed = await changeSettings({ restSound: false })
  await sendTraining()
  expect(sent).toEqual(['settings'])

  const newer = { restStartsItself: false, restSound: true, updatedAt: new Date(Date.parse(changed.updatedAt) + 1000).toISOString() }
  pretendAccount({ workouts: [], sessions: [], settings: newer })
  expect(await getTraining()).toBe(true)
  expect(await readSettings()).toEqual(newer)
})

test('says which account the phone’s using, so nothing goes to someone else’s', async () => {
  await saveAccount({ id: 'me', email: 'me@example.com' })
  await saveSession(session)
  const said: unknown[] = []
  vi.stubGlobal('fetch', async (_address: string, options: RequestInit) => {
    said.push(new Headers(options.headers).get('x-account'))
    return Response.json({ workouts: [], sessions: [], settings: null })
  })
  await getTraining()
  await sendTraining()
  expect(said).toEqual(['me', 'me'])
})

test('stops sending if someone else signs in halfway, so they don’t get the rest', async () => {
  await saveAccount({ id: 'me', email: 'me@example.com' })
  await saveSession(session)
  await saveSession({ ...session, id: 'tuesday' })
  const sentTo: unknown[] = []
  vi.stubGlobal('fetch', async (_address: string, options: RequestInit) => {
    sentTo.push(new Headers(options.headers).get('x-account'))
    // You sign out and someone else signs in, while this one's still waiting for an answer.
    await clearPhone()
    await saveAccount({ id: 'someone-else', email: 'else@example.com' })
    return Response.json({})
  })
  await sendTraining()
  expect(sentTo).toEqual(['me'])
})

test('training that arrives after you’ve signed out isn’t put back on the phone', async () => {
  await saveAccount({ id: 'me', email: 'me@example.com' })
  let answer: (response: Response) => void = () => {}
  vi.stubGlobal('fetch', () => new Promise<Response>((resolve) => (answer = resolve)))
  const getting = getTraining()
  await new Promise((resolve) => setTimeout(resolve, 20))

  await clearPhone()
  answer(Response.json({ workouts: [workout], sessions: [session], settings: null }))
  expect(await getting).toBe(false)
  expect(await readWorkout('legs')).toBeUndefined()
  expect(await readSession('monday')).toBeUndefined()
})

test('knows you’re signed in again if you did it in another tab', async () => {
  await saveAccount({ id: 'me', email: 'me@example.com' })
  vi.stubGlobal('fetch', async () => Response.json({}, { status: 401 }))
  await expect(getTraining()).rejects.toThrow('signed out')
  expect(accountState().signedOut).toBe(true)

  pretendAccount()
  await getTraining()
  expect(accountState().signedOut).toBe(false)
})

test('still knows you’re signed out when the API breaks', async () => {
  await saveAccount({ id: 'me', email: 'me@example.com' })
  vi.stubGlobal('fetch', async () => Response.json({}, { status: 401 }))
  await expect(getTraining()).rejects.toThrow('signed out')
  vi.stubGlobal('fetch', async () => Response.json({}, { status: 500 }))
  await expect(getTraining()).rejects.toThrow('500')
  expect(accountState().signedOut).toBe(true)
})

test('knows when it couldn’t see what’s in your account', async () => {
  await saveAccount({ id: 'me', email: 'me@example.com' })
  vi.stubGlobal('fetch', async () => Response.json({}, { status: 500 }))
  await expect(getTraining()).rejects.toThrow('500')
  expect(accountState().couldntGet).toBe(true)

  pretendAccount()
  await getTraining()
  expect(accountState().couldntGet).toBe(false)

  // Now it knows what's in there, even if that's nothing. So no signal at the gym is fine.
  vi.stubGlobal('fetch', async () => Promise.reject(new TypeError('No signal')))
  await expect(getTraining()).rejects.toThrow('No signal')
  expect(accountState().couldntGet).toBe(false)
})

test('something saved just as a send finishes still goes', async () => {
  await saveAccount({ id: 'me', email: 'me@example.com' })
  afterEverySave(sendWhatsNew)
  // The gap's tiny, so this saves at lots of slightly different moments after the answer.
  for (let turns = 0; turns < 25; turns++) {
    let second: Promise<void> | undefined
    vi.stubGlobal('fetch', async () => {
      second ??= waitTurns(turns).then(() => saveSession({ ...session, id: `second-${turns}` }))
      return Response.json({})
    })
    await saveSession({ ...session, id: `first-${turns}` })
    await vi.waitFor(() => expect(second).toBeDefined())
    await second
    await sendingToStop()
    expect(await readUnsent()).toEqual([])
  }
})

async function waitTurns(turns: number) {
  for (let i = 0; i < turns; i++) await new Promise((resolve) => setImmediate(resolve))
}

const sendingToStop = () => new Promise((resolve) => setTimeout(resolve, 15))
