import { beforeAll, expect, test, vi } from 'vitest'
import { verification } from '../src/db/schema.ts'
import { startApi } from './testApi.ts'

let api: Awaited<ReturnType<typeof startApi>>
beforeAll(async () => {
  api = await startApi()
})

const whoAmI = async (cookie?: string) => (await api.request('/auth/get-session', { cookie })).json()

test('signs you in with the code from your email', async () => {
  const cookie = await api.signIn('sam@example.com')
  expect(await whoAmI(cookie)).toMatchObject({ user: { email: 'sam@example.com' } })
  expect(await whoAmI()).toBeNull()
})

test('keeps you signed in for 90 days, with a cookie other code on the page can’t read', async () => {
  const response = await api.useCode('alex@example.com', await api.askForCode('alex@example.com'))
  const [cookie] = response.headers.getSetCookie()
  expect(cookie).toContain('Max-Age=7776000')
  expect(cookie).toContain('HttpOnly')
  expect(cookie).toContain('SameSite=Lax')
})

test('the 90 days start again when you use the app', async () => {
  const cookie = await api.signIn('robin@example.com')
  expect((await api.request('/training', { cookie })).headers.getSetCookie()).toEqual([])

  vi.useFakeTimers({ now: Date.now() + 40 * 24 * 60 * 60 * 1000, toFake: ['Date'] })
  try {
    const later = await api.request('/training', { cookie })
    expect(later.headers.getSetCookie().join()).toContain('Max-Age=7776000')
  } finally {
    vi.useRealTimers()
  }
})

test('a code only works once', async () => {
  const code = await api.askForCode('jo@example.com')
  expect((await api.useCode('jo@example.com', code)).status).toBe(200)
  expect((await api.useCode('jo@example.com', code)).status).toBe(400)
})

test('three wrong codes and the right one stops working', async () => {
  const code = await api.askForCode('kit@example.com')
  const wrong = code === '000000' ? '111111' : '000000'
  for (let i = 0; i < 3; i++) expect((await api.useCode('kit@example.com', wrong)).status).toBe(400)
  expect((await api.useCode('kit@example.com', code)).ok).toBe(false)
})

test('the code isn’t saved as it is, so someone reading the database can’t use it', async () => {
  const code = await api.askForCode('max@example.com')
  expect(JSON.stringify(await api.db.select().from(verification))).not.toContain(code)
})

test('another website can’t sign you out', async () => {
  const cookie = await api.signIn('ash@example.com')
  const response = await api.request('/auth/sign-out', { method: 'POST', body: {}, cookie, from: 'https://elsewhere.example' })
  expect(response.status).toBe(403)
  expect(await whoAmI(cookie)).not.toBeNull()
})
