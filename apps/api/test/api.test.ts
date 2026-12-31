import type { Session, Workout } from '@workout/shared'
import { beforeAll, expect, test } from 'vitest'
import { later, makeSession, makeWorkout } from './makeTraining.ts'
import { startApi } from './testApi.ts'

let api: Awaited<ReturnType<typeof startApi>>
let me: string
let them: string
beforeAll(async () => {
  api = await startApi()
  me = await api.signIn('me@example.com')
  them = await api.signIn('them@example.com')
})

const put = async (path: string, body: unknown, cookie = me) => (await api.request(path, { method: 'PUT', body, cookie })).status
const read = async (cookie = me) =>
  (await (await api.request('/training', { cookie })).json()) as { workouts: Workout[]; sessions: Session[] }

test('says no to everything if you’re not signed in', async () => {
  expect((await api.request('/training')).status).toBe(401)
  expect(await put('/workouts', makeWorkout(), '')).toBe(401)
  expect(await put('/sessions', makeSession(), '')).toBe(401)
})

test('saves what the phone sends, and gives it back the same', async () => {
  const workout = makeWorkout()
  const session = makeSession()
  expect(await put('/workouts', workout)).toBe(200)
  expect(await put('/sessions', session)).toBe(200)
  expect(await put('/sessions', session)).toBe(200)
  expect(await read()).toEqual({ workouts: [workout], sessions: [session], settings: null })
})

test('one account can’t read or change another’s', async () => {
  const session = makeSession()
  const workout = makeWorkout()
  await put('/sessions', session)
  await put('/workouts', workout)
  const before = await read()

  expect(await read(them)).toEqual({ workouts: [], sessions: [], settings: null })
  expect(await put('/sessions', { ...session, name: 'Changed', updatedAt: later }, them)).toBe(409)
  expect(await put('/workouts', { ...workout, name: 'Changed', updatedAt: later }, them)).toBe(409)
  expect(await read()).toEqual(before)
})

test('you can’t choose whose it is', async () => {
  const session = makeSession()
  const [{ id: theirId }] = (await (await api.request('/auth/list-sessions', { cookie: them })).json()) as [{ id: string }]
  expect(await put('/sessions', { ...session, userId: theirId })).toBe(200)
  expect((await read()).sessions.map(({ id }) => id)).toContain(session.id)
  expect((await read(them)).sessions).toEqual([])
})

test('says no if the phone’s using a different account from the one that’s signed in', async () => {
  const [{ userId: theirId }] = (await (await api.request('/auth/list-sessions', { cookie: them })).json()) as [{ userId: string }]
  const before = await read()
  expect((await api.request('/training', { cookie: me, account: theirId })).status).toBe(401)
  const request = { method: 'PUT', body: makeSession(), cookie: me, account: theirId }
  expect((await api.request('/sessions', request)).status).toBe(401)
  expect(await read()).toEqual(before)
})

test('says no to things that don’t make sense', async () => {
  expect(await put('/sessions', {})).toBe(400)
  expect(await put('/sessions', makeSession({ startedAt: 'yesterday' }))).toBe(400)
  expect(await put('/workouts', makeWorkout({ id: '1' }))).toBe(400)
  expect(await put('/workouts', makeWorkout({ name: '' }))).toBe(400)
})
