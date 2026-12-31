import type { Session } from '@workout/shared'
import { expect, test } from 'vitest'
import { finishedSessions, lastDone, lastTimeFor, nextUpFirst, targetFor } from './history.ts'
import { finishSession, logSet, removeSet, startSession } from './session.ts'
import { moment, upperBody } from './testData.ts'

/** A finished workout on that day, with one bench press set for each number of reps. */
function benchDay(day: string, reps: number[], workout = upperBody): Session {
  let session = startSession(workout, moment('18:00', day))
  const bench = session.exercises[0]
  if (!bench) throw new Error('No bench press')
  reps.forEach((amount, index) => {
    const numbers = { kg: 60, amount }
    session = logSet(session, bench.id, { target: numbers, done: numbers }, moment(`18:1${index}`, day))
  })
  return finishSession(session, moment('19:00', day).now)
}

test('last time is the newest finished workout with that exercise in it', () => {
  const sessions = [benchDay('2027-01-08', [8, 7]), benchDay('2027-01-04', [6, 6])]
  expect(lastTimeFor('bench-press', sessions)).toEqual([{ kg: 60, amount: 8 }, { kg: 60, amount: 7 }])
})

test('ignores deleted workouts, the one you’re doing now, and ones where you skipped it', () => {
  const deleted = { ...benchDay('2027-01-10', [1, 1]), deletedAt: '2027-01-11T09:00:00.000Z' }
  const doingNow = { ...benchDay('2027-01-09', [2, 2]), finishedAt: null }
  const skipped = benchDay('2027-01-08', [])
  const real = benchDay('2027-01-04', [6, 6])
  expect(lastTimeFor('bench-press', [deleted, doingNow, skipped, real])[0]).toEqual({ kg: 60, amount: 6 })
  expect(finishedSessions([deleted, doingNow, skipped, real])).toEqual([real])
})

test('a workout with nothing logged doesn’t count as done', () => {
  const nothing = benchDay('2027-01-08', [])
  expect(lastDone('upper-body', [nothing])).toBeNull()
  expect(finishedSessions([nothing])).toEqual([])
})

test('keeps a missing set’s place', () => {
  const session = benchDay('2027-01-04', [8, 7])
  const first = session.exercises[0]?.logged[0]
  const withoutFirst = removeSet(session, first?.id ?? '', moment('19:05').now)
  expect(lastTimeFor('bench-press', [withoutFirst])).toEqual([null, { kg: 60, amount: 7 }])
})

test('today’s target comes from last time', () => {
  const bench = upperBody.exercises[0]
  if (!bench) throw new Error('No bench press')
  expect(targetFor(bench, [benchDay('2027-01-04', [8, 8])])).toEqual({ kg: 62.5, amounts: [5, 5] })
  expect(targetFor(bench, [])).toEqual({ kg: null, amounts: [5, 5] })
})

test('is empty for an exercise you’ve never done', () => {
  expect(lastTimeFor('deadlift', [benchDay('2027-01-04', [8, 8])])).toEqual([])
  expect(lastDone('nope', [])).toBeNull()
})

test('next up is the workout you’ve gone longest without, and never-done ones come first', () => {
  const legs = { ...upperBody, id: 'legs', position: 1 }
  const push = { ...upperBody, id: 'push', position: 2 }
  const pull = { ...upperBody, id: 'pull', position: 3 }
  const removed = { ...upperBody, id: 'removed', deletedAt: '2027-01-01T09:00:00.000Z' }
  const sessions = [benchDay('2027-01-08', [8], upperBody), benchDay('2027-01-04', [8], legs)]
  const order = nextUpFirst([upperBody, legs, pull, push, removed], sessions).map((workout) => workout.id)
  expect(order).toEqual(['push', 'pull', 'legs', 'upper-body'])
})
