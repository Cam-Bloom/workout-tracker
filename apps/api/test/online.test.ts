import { afterEach, expect, test, vi } from 'vitest'
import { emailCode } from '../src/auth/emailCode.ts'
import { readSettings } from '../src/settings.ts'
import { startApi } from './testApi.ts'

afterEach(() => vi.unstubAllGlobals())

const vercel = {
  DATABASE_URL: 'postgres://somewhere',
  BETTER_AUTH_SECRET: 'only for tests, and at least 32 letters',
  RESEND_API_KEY: 'a key',
  EMAIL_FROM: 'Workout <codes@example.com>',
  VERCEL_PROJECT_PRODUCTION_URL: 'workouts.example.com',
  VERCEL_URL: 'workouts-abc.vercel.app',
}

test('knows every address the app is on', () => {
  expect(readSettings(vercel).hosts).toEqual(['workouts.example.com', 'workouts-abc.vercel.app'])
  expect(readSettings({ ...vercel, APP_HOSTS: 'one.example, two.example' }).hosts.slice(2)).toEqual(['one.example', 'two.example'])
})

test('says which setting is missing', () => {
  expect(() => readSettings({ ...vercel, DATABASE_URL: undefined })).toThrow('DATABASE_URL')
})

test('emails the code', async () => {
  const send = vi.fn<(url: string, request: RequestInit) => Promise<Response>>(async () => new Response('{}'))
  vi.stubGlobal('fetch', send)
  await emailCode({ apiKey: 'a key', from: 'codes@example.com' }, 'sam@example.com', '123456')
  const [url, request] = send.mock.calls[0] ?? []
  expect(url).toBe('https://api.resend.com/emails')
  expect(request?.headers).toMatchObject({ authorization: 'Bearer a key' })
  expect(JSON.parse(String(request?.body))).toMatchObject({ to: 'sam@example.com', subject: '123456 is your sign-in code' })
})

test('an email that couldn’t be sent is an error, so it shows up in Vercel’s log', async () => {
  vi.stubGlobal('fetch', async () => new Response('daily limit', { status: 429 }))
  await expect(emailCode({ apiKey: '', from: '' }, 'sam@example.com', '123456')).rejects.toThrow('429: daily limit')
})

test('says so if the email couldn’t be sent, so you don’t wait for one', async () => {
  const api = await startApi({ emailWorks: false })
  const body = { email: 'sam@example.com', type: 'sign-in' }
  expect((await api.request('/auth/email-otp/send-verification-otp', { method: 'POST', body })).status).toBe(503)
})

test('online, you can only ask for three codes a minute, and cookies need https', async () => {
  const api = await startApi({ online: true })
  const ask = () =>
    api.request('/auth/email-otp/send-verification-otp', { method: 'POST', body: { email: 'sam@example.com', type: 'sign-in' } })
  const statuses = []
  for (let i = 0; i < 4; i++) statuses.push((await ask()).status)
  expect(statuses).toEqual([200, 200, 200, 429])

  const response = await api.useCode('sam@example.com', api.codes.get('sam@example.com') ?? '')
  expect(response.headers.getSetCookie()[0]).toMatch(/^__Secure-.*; Secure/)
})
