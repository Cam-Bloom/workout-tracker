import type { Session } from '@workout/shared'
import { expect, test } from 'vitest'
import { nextSet } from './nextSet.ts'
import { finishSession, logSet, restEnds, startSession, type SetNumbers } from './session.ts'
import { moment, upperBody } from './testData.ts'

function log(session: Session, done: SetNumbers, time: string): Session {
  const next = nextSet(session, [])
  if (!next) throw new Error('Nothing left to do')
  return logSet(session, next.exercise.id, { target: next.aim, done }, moment(time))
}

test('starts on the target from last time', () => {
  let lastWeek = startSession(upperBody, moment('18:00', '2026-12-28'))
  lastWeek = log(log(lastWeek, { kg: 60, amount: 8 }, '18:05'), { kg: 60, amount: 7 }, '18:10')
  const next = nextSet(startSession(upperBody, moment('18:00')), [finishSession(lastWeek, moment('19:00').now)])
  expect(next).toMatchObject({ place: 0, target: { kg: 60, amounts: [8, 8] }, start: { kg: 60, amount: 8 } })
  expect(next?.lastTime).toEqual([{ kg: 60, amount: 8 }, { kg: 60, amount: 7 }])
})

test('asks for a weight the first time, then keeps the one you used', () => {
  const session = startSession(upperBody, moment('18:00'))
  expect(nextSet(session, [])?.start).toEqual({ kg: null, amount: 5 })
  const second = nextSet(log(session, { kg: 40, amount: 6 }, '18:05'), [])
  expect(second).toMatchObject({ place: 1, start: { kg: 40, amount: 5 }, aim: { kg: null, amount: 5 } })
})

test('goes to the next exercise, then there’s nothing left', () => {
  let session = startSession(upperBody, moment('18:00'))
  session = log(log(session, { kg: 40, amount: 6 }, '18:05'), { kg: 40, amount: 6 }, '18:08')
  expect(nextSet(session, [])).toMatchObject({ place: 0, exercise: { exerciseId: 'plank' }, start: { kg: null, amount: 30 } })
  expect(nextSet(log(session, { kg: null, amount: 30 }, '18:12'), [])).toBeUndefined()
})

test('the rest ends the right time after your last set', () => {
  const session = startSession(upperBody, moment('18:00'))
  expect(restEnds(session)).toBeUndefined()
  const rested = restEnds(log(session, { kg: 40, amount: 6 }, '18:05'))
  expect(new Date(rested ?? 0).toISOString()).toBe('2027-01-04T18:07:30.000Z')
})
