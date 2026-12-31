import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { beepAt, getReadyToBeep } from './beep'

const start = vi.fn()
const phone: { audio?: PretendAudio } = {}

/** Just enough of the browser's sound to count the notes. */
class PretendAudio {
  constructor() {
    phone.audio = this
  }

  state = 'suspended'
  currentTime = 0
  resume = async () => void (this.state = 'running')
  createOscillator = () => ({ frequency: {}, connect: (to: unknown) => to, start, stop: () => {} })
  createGain = () => ({
    gain: { setValueAtTime: () => {}, linearRampToValueAtTime: () => {} },
    connect: () => {},
  })
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('AudioContext', PretendAudio)
  vi.stubGlobal('document', Object.assign(new EventTarget(), { visibilityState: 'visible' }))
  start.mockClear()
  getReadyToBeep()
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

test('beeps twice when the time comes, not before', () => {
  beepAt(Date.now() + 90_000)
  vi.advanceTimersByTime(89_999)
  expect(start).not.toHaveBeenCalled()
  vi.advanceTimersByTime(1)
  expect(start).toHaveBeenCalledTimes(2)
})

test('doesn’t if you’ve logged the next set by then', () => {
  const cancel = beepAt(Date.now() + 90_000)
  cancel()
  vi.advanceTimersByTime(100_000)
  expect(start).not.toHaveBeenCalled()
})

test('doesn’t if your phone was locked and you’ve only just opened it', () => {
  const time = Date.now() + 90_000
  beepAt(time)
  vi.setSystemTime(time + 60_000)
  vi.advanceTimersByTime(90_000)
  expect(start).not.toHaveBeenCalled()
})

test('still beeps if you looked at something else during your rest', () => {
  beepAt(Date.now() + 90_000)
  // iPhones stop a page's sound when you leave it.
  if (phone.audio) phone.audio.state = 'interrupted'
  vi.advanceTimersByTime(30_000)
  document.dispatchEvent(new Event('visibilitychange'))
  vi.advanceTimersByTime(60_000)
  expect(start).toHaveBeenCalledTimes(2)
})
