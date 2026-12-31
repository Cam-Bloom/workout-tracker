import type { Session } from '@workout/shared'
import { expect, test } from 'vitest'
import {
  addExercises,
  currentExercise,
  doNow,
  emptyWorkout,
  finishSession,
  fixSet,
  lastLogged,
  logSet,
  removeSet,
  sameAgain,
  skipExercise,
  startSession,
  type SetNumbers,
} from './session.ts'
import { nextSet } from './nextSet.ts'
import { moment, upperBody } from './testData.ts'
import { newLines } from './workouts.ts'
import { swapExercise } from './swap.ts'

const sixtyForEight = { kg: 60, amount: 8 }
const start = () => startSession(upperBody, moment('18:00'))

function logCurrent(session: Session, time: string, done: SetNumbers = sixtyForEight): Session {
  const exercise = currentExercise(session)
  if (!exercise) throw new Error('Nothing left to log')
  return logSet(session, exercise.id, { target: sixtyForEight, done }, moment(time))
}

test('starting copies the workout, so changing it later doesn’t change this', () => {
  const session = start()
  expect(session).toMatchObject({ workoutId: 'upper-body', name: 'Upper body', finishedAt: null, plannedFor: null })
  expect(session.exercises[0]).toMatchObject({ exerciseId: 'bench-press', sets: 2, min: 5, max: 8, logged: [] })
  expect(session.exercises[0]?.id).not.toBe('line-1')
})

test('goes through every set of an exercise, then on to the next, then it’s done', () => {
  let session = start()
  const order: (string | undefined)[] = []
  for (const time of ['18:05', '18:08', '18:12']) {
    order.push(currentExercise(session)?.exerciseId)
    session = logCurrent(session, time)
  }
  expect(order).toEqual(['bench-press', 'bench-press', 'plank'])
  expect(currentExercise(session)).toBeUndefined()
})

test('saves the target next to what you did', () => {
  const session = logCurrent(start(), '18:05', { kg: 62.5, amount: 6 })
  expect(lastLogged(session)?.set).toMatchObject({ position: 0, targetKg: 60, targetReps: 8, kg: 62.5, reps: 6, seconds: null })
})

test('saves seconds as seconds, not reps', () => {
  let session = start()
  const plank = session.exercises[1]
  if (!plank) throw new Error('No plank')
  session = logSet(session, plank.id, { target: { kg: null, amount: 30 }, done: { kg: null, amount: 35 } }, moment('18:05'))
  expect(lastLogged(session)?.set).toMatchObject({ targetSeconds: 30, seconds: 35, reps: null, targetReps: null })
})

test('fixing a set changes what you did, not the target or the time', () => {
  const session = logCurrent(start(), '18:05')
  const set = lastLogged(session)?.set
  if (!set) throw new Error('No set')
  const fixed = fixSet(session, set.id, { kg: 60, amount: 6 }, moment('18:06').now)
  expect(lastLogged(fixed)?.set).toEqual({ ...set, reps: 6 })
  expect(fixed.updatedAt).toBe(moment('18:06').now)
})

test('fixing one number leaves the other as it is now', () => {
  const session = logCurrent(start(), '18:05')
  const id = lastLogged(session)?.set.id ?? ''
  const heavier = fixSet(session, id, { kg: 65 }, moment('18:06').now)
  expect(lastLogged(heavier)?.set).toMatchObject({ kg: 65, reps: 8 })
  expect(lastLogged(fixSet(heavier, id, { amount: 7 }, moment('18:07').now))?.set).toMatchObject({ kg: 65, reps: 7 })
})

test('taking a set back puts you on that set again', () => {
  const session = logCurrent(logCurrent(start(), '18:05'), '18:08')
  const undone = removeSet(session, lastLogged(session)?.set.id ?? '', moment('18:09').now)
  expect(currentExercise(undone)?.exerciseId).toBe('bench-press')
  expect(undone.exercises[0]?.logged).toHaveLength(1)
})

test('logging after you take out an earlier set fills its place', () => {
  const session = logCurrent(logCurrent(start(), '18:05'), '18:08')
  const withoutFirst = removeSet(session, session.exercises[0]?.logged[0]?.id ?? '', moment('18:09').now)
  const again = logCurrent(withoutFirst, '18:10')
  expect(again.exercises[0]?.logged.map((set) => set.position).sort()).toEqual([0, 1])
})

test('skipping moves on, and keeps the sets you’d done', () => {
  const session = logCurrent(start(), '18:05')
  const skipped = skipExercise(session, session.exercises[0]?.id ?? '', moment('18:06').now)
  expect(currentExercise(skipped)?.exerciseId).toBe('plank')
  expect(skipped.exercises[0]?.logged).toHaveLength(1)
})

test('taking a set back from an exercise you skipped doesn’t bring it back, until you do it now', () => {
  const done = logCurrent(start(), '18:05')
  const skipped = skipExercise(done, done.exercises[0]?.id ?? '', moment('18:06').now)
  const undone = removeSet(skipped, lastLogged(skipped)?.set.id ?? '', moment('18:07').now)
  expect(currentExercise(undone)?.exerciseId).toBe('plank')
  const session = doNow(undone, idOf(undone, 'bench-press'), moment('18:07').now)
  expect(currentExercise(session)).toMatchObject({ exerciseId: 'bench-press', logged: [] })
})

test('finishing days later still ends at the last set', () => {
  const session = logCurrent(start(), '18:05')
  const finished = finishSession(session, moment('09:00', '2027-01-07').now)
  expect(finished.finishedAt).toBe(moment('18:05').now)
})

test('nothing changes the session it was given', () => {
  const session = start()
  const before = structuredClone(session)
  logCurrent(session, '18:05')
  skipExercise(session, session.exercises[0]?.id ?? '', moment('18:05').now)
  expect(session).toEqual(before)
})

const namesOf = (session: Session) => session.exercises.map((exercise) => exercise.exerciseId)
const idOf = (session: Session, exerciseId: string) => session.exercises.find((item) => item.exerciseId === exerciseId)?.id ?? ''

test('jumping to an exercise does it now, and then goes back to the one you left', () => {
  const halfway = logCurrent(start(), '18:05')
  let session = doNow(halfway, idOf(halfway, 'plank'), moment('18:06').now)
  expect(namesOf(session)).toEqual(['plank', 'bench-press'])
  expect(currentExercise(session)?.exerciseId).toBe('plank')

  session = logCurrent(session, '18:08', { kg: null, amount: 30 })
  expect(currentExercise(session)?.exerciseId).toBe('bench-press')
  expect(currentExercise(session)?.logged).toHaveLength(1)
})

test('exercises you’ve finished stay in front of the one you jump to', () => {
  let session = logCurrent(logCurrent(start(), '18:05'), '18:08')
  session = doNow(session, idOf(session, 'plank'), moment('18:09').now)
  expect(namesOf(session)).toEqual(['bench-press', 'plank'])
})

test('jumping to an exercise you skipped brings it back', () => {
  const session = start()
  const skipped = skipExercise(session, idOf(session, 'bench-press'), moment('18:05').now)
  const back = doNow(skipped, idOf(session, 'bench-press'), moment('18:06').now)
  expect(currentExercise(back)?.exerciseId).toBe('bench-press')
  expect(back.exercises[0]?.skipped).toBe(false)
})

test('an empty workout takes exercises as you go', () => {
  const empty = startSession(emptyWorkout, moment('18:00'))
  expect(empty).toMatchObject({ workoutId: null, name: 'Workout', exercises: [] })
  expect(currentExercise(empty)).toBeUndefined()

  const session = addExercises(empty, newLines(['back-squat', 'plank'], [], moment('18:01')), moment('18:01').now)
  expect(currentExercise(session)).toMatchObject({ exerciseId: 'back-squat', sets: 3, skipped: false, logged: [] })
  expect(namesOf(session)).toEqual(['back-squat', 'plank'])
})

test('an extra set is only there until you log it, and never changes the plan', () => {
  const benchDone = logCurrent(logCurrent(start(), '18:05'), '18:08')
  const extra = { sessionExerciseId: idOf(benchDone, 'bench-press'), after: 2 }
  expect(currentExercise(benchDone)?.exerciseId).toBe('plank')
  expect(nextSet(benchDone, [], extra)).toMatchObject({ exercise: { exerciseId: 'bench-press', sets: 2 }, place: 2, outOf: 3 })

  const logged = logSet(benchDone, extra.sessionExerciseId, { target: sixtyForEight, done: sixtyForEight }, moment('18:11'))
  expect(currentExercise(logged, extra)?.exerciseId).toBe('plank')
  expect(logged.exercises[0]).toMatchObject({ sets: 2, logged: [{}, {}, {}] })
})

test('doing one again has the same exercises, but none of the sets you logged', () => {
  const again = startSession(sameAgain(logCurrent(start(), '18:05')), moment('18:00', '2027-01-06'))
  expect(again).toMatchObject({ workoutId: 'upper-body', name: 'Upper body', finishedAt: null })
  expect(again.exercises.map(({ exerciseId, sets, logged }) => [exerciseId, sets, logged.length])).toEqual([
    ['bench-press', 2, 0],
    ['plank', 1, 0],
  ])
})

test('doing one again keeps your swaps and leaves out what you skipped', () => {
  const benchOnce = logCurrent(start(), '18:05')
  const swapped = swapExercise(benchOnce, idOf(benchOnce, 'bench-press'), 'press-up', moment('18:06'))
  const session = skipExercise(swapped, idOf(swapped, 'plank'), moment('18:07').now)
  expect(sameAgain(session).exercises.map(({ exerciseId, sets }) => [exerciseId, sets])).toEqual([['press-up', 2]])
})
