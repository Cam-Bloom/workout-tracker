import type { Session } from '@workout/shared'
import { expect, test } from 'vitest'
import { nextSet } from './nextSet.ts'
import { addExercises, emptyWorkout, finishSession, logSet, skipExercise, startSession } from './session.ts'
import { moment, upperBody } from './testData.ts'
import { plannedSets, stillTraining, throwAway, unfinishedSession } from './unfinished.ts'
import { newLines } from './workouts.ts'

function halfway(day = '2027-01-04'): Session {
  const session = startSession(upperBody, moment('18:00', day))
  const next = nextSet(session, [])
  if (!next) throw new Error('Nothing to do')
  return logSet(session, next.exercise.id, { target: next.aim, done: { kg: 60, amount: 8 } }, moment('18:05', day))
}

test('finds the newest one you didn’t finish', () => {
  const session = halfway('2027-01-06')
  expect(unfinishedSession([halfway('2027-01-04'), session], moment('19:00').now)).toBe(session)
})

test('ignores finished ones, thrown away ones, and ones with nothing logged', () => {
  const { now } = moment('19:00')
  const nothingLogged = startSession(upperBody, moment('18:00'))
  expect(unfinishedSession([finishSession(halfway(), now), throwAway(halfway(), now), nothingLogged], now)).toBeUndefined()
})

test('an empty workout counts for two hours after you pick exercises, even with nothing logged', () => {
  const empty = startSession(emptyWorkout, moment('18:00'))
  const picked = addExercises(empty, newLines(['back-squat'], [], moment('18:05')), moment('18:05').now)
  expect(unfinishedSession([empty], moment('18:06').now)).toBeUndefined()
  expect(unfinishedSession([picked], moment('20:04').now)).toBe(picked)
  expect(stillTraining(picked, moment('20:04').now)).toBe(true)
  expect(unfinishedSession([picked], moment('20:06').now)).toBeUndefined()
})

test('you’re still training for two hours after your last set', () => {
  expect(stillTraining(halfway(), moment('20:04').now)).toBe(true)
  expect(stillTraining(halfway(), moment('20:06').now)).toBe(false)
})

test('counts the sets you meant to do', () => {
  const session = halfway()
  expect(plannedSets(session)).toBe(3)
  expect(plannedSets(skipExercise(session, session.exercises[0]?.id ?? '', moment('18:06').now))).toBe(2)
})
