import 'fake-indexeddb/auto'
import type { Workout } from '@workout/shared'
import { afterEach, expect, test, vi } from 'vitest'
import { saveWorkouts } from '../phone/storage'
import { giveFile, trainingFile } from './download'

afterEach(() => vi.unstubAllGlobals())

const legs: Workout = {
  id: 'legs',
  name: 'Legs',
  position: 0,
  fromPlan: null,
  updatedAt: '2027-01-04T18:00:00.000Z',
  deletedAt: null,
  exercises: [],
}

test('the file has everything on the phone in it', async () => {
  await saveWorkouts([legs])
  const file = await trainingFile(new Date('2027-01-05T18:00:00.000Z'))
  expect(file.name).toBe('my-training-2027-01-05.json')
  expect(JSON.parse(await file.text())).toEqual({
    downloadedAt: '2027-01-05T18:00:00.000Z',
    workouts: [legs],
    sessions: [],
    settings: { restStartsItself: true, restSound: true, updatedAt: '1970-01-01T00:00:00.000Z' },
  })
})

function pretendIphone(share: () => Promise<void>) {
  vi.stubGlobal('navigator', { maxTouchPoints: 5, canShare: () => true, share })
}

test('closing the share sheet isn’t a problem, but anything else is', async () => {
  const file = new File(['{}'], 'my-training.json')
  pretendIphone(() => Promise.reject(new DOMException('Closed', 'AbortError')))
  await expect(giveFile(file)).resolves.toBeUndefined()

  pretendIphone(() => Promise.reject(new DOMException('No', 'NotAllowedError')))
  await expect(giveFile(file)).rejects.toThrow('No')
})
