import type { Session } from '@workout/shared'
import { expect, test } from 'vitest'
import { goingUp, loggedSets, removeFinishedSet, sessionMinutes } from './finished.ts'
import { nextSet } from './nextSet.ts'
import { finishSession, fixSet, logSet, removeSet, startSession } from './session.ts'
import { moment, upperBody } from './testData.ts'

/** Bench press for these reps from 18:05, then a plank. */
function finished(reps: number[]): Session {
  let session = startSession(upperBody, moment('18:00'))
  reps.concat(30).forEach((amount, index) => {
    const next = nextSet(session, [])
    if (!next) throw new Error('Nothing left to do')
    const kg = index < reps.length ? 60 : null
    session = logSet(session, next.exercise.id, { target: next.aim, done: { kg, amount } }, moment(`18:0${index + 5}`))
  })
  return finishSession(session, moment('21:00').now)
}

test('counts the sets, and the minutes to your last one', () => {
  const session = finished([8, 8])
  expect(loggedSets(session)).toHaveLength(3)
  expect(sessionMinutes(session)).toBe(7)
})

test('keeps the last set, and removing one twice is fine', () => {
  const session = finished([])
  const [plank] = loggedSets(session)
  expect(removeFinishedSet(session, plank?.id ?? '', moment('22:00').now)).toEqual(session)

  const two = finished([8])
  const [bench] = loggedSets(two)
  const one = removeFinishedSet(two, bench?.id ?? '', moment('22:00').now)
  expect(loggedSets(one)).toHaveLength(1)
  expect(removeFinishedSet(one, bench?.id ?? '', moment('22:01').now)).toEqual(one)
})

test('leaves out the gap if you carried on the next day', () => {
  let session = startSession(upperBody, moment('18:00'))
  for (const time of [moment('18:05'), moment('18:00', '2027-01-05'), moment('18:10', '2027-01-05')]) {
    const next = nextSet(session, [])
    if (next) session = logSet(session, next.exercise.id, { target: next.aim, done: { kg: 60, amount: 8 } }, time)
  }
  expect(sessionMinutes(finishSession(session, moment('18:11', '2027-01-05').now))).toBe(15)
})

test('says what goes up next time', () => {
  expect(goingUp(finished([8, 8]))).toEqual([{ exerciseId: 'bench-press', kg: 62.5 }])
  expect(goingUp(finished([8, 7]))).toEqual([])
})

test('says nothing about an exercise you skipped', () => {
  expect(goingUp(finishSession(startSession(upperBody, moment('18:00')), moment('18:30').now))).toEqual([])
})

test('fixing a number after the workout changes what you aim for next', () => {
  const session = finished([8, 8])
  expect(nextSet(startSession(upperBody, moment('18:00', '2027-01-06')), [session])?.target).toEqual({ kg: 62.5, amounts: [5, 5] })

  const wrong = loggedSets(session)[1]
  if (!wrong) throw new Error('No second set')
  const fixed = fixSet(session, wrong.id, { kg: 60, amount: 6 }, moment('22:00').now)
  expect(goingUp(fixed)).toEqual([])
  expect(nextSet(startSession(upperBody, moment('18:00', '2027-01-06')), [fixed])?.target).toEqual({ kg: 60, amounts: [8, 7] })
})

test('an extra set you took back doesn’t stop the weight going up', () => {
  const done = finished([8, 8])
  const bench = done.exercises[0]
  if (!bench) throw new Error('No bench press')
  const set = { kg: 60, amount: 4 }
  const withExtra = logSet(done, bench.id, { target: set, done: set }, moment('18:20'))
  expect(goingUp(withExtra)).toEqual([])
  const extra = withExtra.exercises[0]?.logged.at(-1)?.id ?? ''
  expect(goingUp(removeSet(withExtra, extra, moment('18:25').now))).toEqual([{ exerciseId: 'bench-press', kg: 62.5 }])
})

test('only says what goes up in the workout you’ll do next time', () => {
  const session = finished([8, 8])
  const [bench, plank] = upperBody.exercises
  if (!bench || !plank) throw new Error('No exercises')
  expect(goingUp(session, upperBody)).toEqual([{ exerciseId: 'bench-press', kg: 62.5 }])
  // You only swapped bench press in for today, so next time it's still the press-ups.
  expect(goingUp(session, { ...upperBody, exercises: [{ ...bench, exerciseId: 'press-up' }, plank] })).toEqual([])
  // You've changed the workout to 3 sets since, and you haven't done 3 yet.
  expect(goingUp(session, { ...upperBody, exercises: [{ ...bench, sets: 3 }, plank] })).toEqual([])
})
