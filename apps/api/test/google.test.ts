import { beforeAll, expect, test } from 'vitest'
import { startApi } from './testApi.ts'

let api: Awaited<ReturnType<typeof startApi>>
beforeAll(async () => {
  api = await startApi()
})

test('sends you to Google, and tells it where to send you back', async () => {
  const body = { provider: 'google', callbackURL: '/signed-in', errorCallbackURL: '/sign-in' }
  const response = await api.request('/auth/sign-in/social', { method: 'POST', body })
  const { url } = (await response.json()) as { url: string }
  const google = new URL(url)
  expect(google.origin).toBe('https://accounts.google.com')
  expect(google.searchParams.get('client_id')).toBe('our-id')
  expect(google.searchParams.get('redirect_uri')).toBe('http://localhost:5173/api/auth/callback/google')
})

test('won’t send you back to another website', async () => {
  const body = { provider: 'google', callbackURL: 'https://elsewhere.example' }
  expect((await api.request('/auth/sign-in/social', { method: 'POST', body })).status).toBe(403)
})
