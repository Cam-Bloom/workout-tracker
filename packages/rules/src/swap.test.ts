import type { Session } from '@workout/shared'
import { expect, test } from 'vitest'
import { nextSet } from './nextSet.ts'
import { currentExercise, doNow, finishSession, logSet, removeSet, sameAgain, skipExercise, startSession } from './session.ts'
import { notForSwapping, swapEveryTime, swapExercise, swapsFor } from './swap.ts'
import { moment, upperBody } from './testData.ts'

const start = () => startSession(upperBody, moment('18:00'))

function logNext(session: Session, time: string, amount: number): Session {
  const next = nextSet(session, [])
  if (!next) throw new Error('Nothing left to do')
  return logSet(session, next.exercise.id, { target: next.aim, done: { kg: 60, amount } }, moment(time))
}

function swap(session: Session, from: string, to: string): Session {
  const exercise = session.exercises.find((item) => item.exerciseId === from && !item.skipped)
  if (!exercise) throw new Error(`No ${from}`)
  return swapExercise(session, exercise.id, to, moment('18:10'))
}

const summary = (session: Session) =>
  session.exercises.map(({ exerciseId, sets, skipped, swappedFrom, logged }) => ({
    exerciseId,
    sets,
    skipped,
    swappedFrom,
    logged: logged.length,
  }))

test('swapping before you’ve done any keeps the sets and reps, and remembers what was planned', () => {
  const session = swap(start(), 'bench-press', 'dumbbell-bench-press')
  expect(currentExercise(session)).toMatchObject({
    exerciseId: 'dumbbell-bench-press',
    swappedFrom: 'bench-press',
    sets: 2,
    min: 5,
    max: 8,
    restSeconds: 150,
  })
  expect(session.exercises).toHaveLength(2)
})

test('swapping twice still remembers the first one, and swapping back forgets it', () => {
  const twice = swap(swap(start(), 'bench-press', 'dumbbell-bench-press'), 'dumbbell-bench-press', 'press-up')
  expect(currentExercise(twice)?.swappedFrom).toBe('bench-press')
  expect(currentExercise(swap(twice, 'press-up', 'bench-press'))?.swappedFrom).toBeNull()
})

test('swapping halfway keeps the sets you did, and does what’s left with the new one', () => {
  const session = swap(logNext(start(), '18:05', 8), 'bench-press', 'dumbbell-bench-press')
  expect(summary(session)).toEqual([
    { exerciseId: 'bench-press', sets: 2, skipped: true, swappedFrom: null, logged: 1 },
    { exerciseId: 'dumbbell-bench-press', sets: 2, skipped: false, swappedFrom: 'bench-press', logged: 0 },
    { exerciseId: 'plank', sets: 1, skipped: false, swappedFrom: null, logged: 0 },
  ])
  // It's the second set of two, because you've done one already.
  expect(nextSet(session, [])).toMatchObject({ exercise: { exerciseId: 'dumbbell-bench-press' }, place: 1, outOf: 2 })
  expect(currentExercise(logNext(session, '18:15', 8))?.exerciseId).toBe('plank')
})

test('the one you swapped away from counts the sets you missed next time', () => {
  const halfway = swap(logNext(start(), '18:05', 8), 'bench-press', 'dumbbell-bench-press')
  const last = finishSession(logNext(halfway, '18:15', 8), moment('18:20').now)
  expect(nextSet(startSession(upperBody, moment('18:00', '2027-01-06')), [last])?.target).toEqual({ kg: 60, amounts: [8, 6] })
})

test('going from seconds to reps doesn’t ask for 30 to 45 reps', () => {
  const plank = start().exercises[1]
  const session = swap(start(), plank?.exerciseId ?? '', 'dead-bug')
  expect(session.exercises[1]).toMatchObject({ exerciseId: 'dead-bug', sets: 1, min: 10, max: 15, restSeconds: 45 })
})

test('doesn’t offer one that’s already in today’s workout', () => {
  const session = swap(start(), 'plank', 'dumbbell-bench-press')
  const bench = session.exercises[0]
  if (!bench) throw new Error('No bench press')
  const offered = swapsFor(session, bench).map((exercise) => exercise.id)
  expect(offered.length).toBeGreaterThan(0)
  expect(offered).not.toContain('dumbbell-bench-press')
})

test('every time changes that line in the saved workout, and nothing else in it', () => {
  const [bench] = start().exercises
  if (!bench) throw new Error('No bench press')
  const { now } = moment('18:10')
  const workout = swapEveryTime(upperBody, bench, 'dumbbell-bench-press', now)
  expect(workout).toEqual({
    ...upperBody,
    updatedAt: now,
    exercises: [{ ...upperBody.exercises[0], exerciseId: 'dumbbell-bench-press' }, upperBody.exercises[1]],
  })
})

test('every time still finds the line if you’d already swapped it, just for today', () => {
  const swapped = currentExercise(swap(start(), 'bench-press', 'press-up'))
  if (!swapped) throw new Error('No press-up')
  const workout = swapEveryTime(upperBody, swapped, 'dumbbell-bench-press', moment('18:10').now)
  expect(workout.exercises[0]?.exerciseId).toBe('dumbbell-bench-press')
})

const again = (session: Session) => sameAgain(session).exercises.map(({ exerciseId, sets }) => [exerciseId, sets])
const idOf = (session: Session, exerciseId: string) => session.exercises.find((line) => line.exerciseId === exerciseId)?.id ?? ''
const { now } = moment('18:30')

test('going back to the first one leaves out the one you swapped it for', () => {
  const halfway = swap(logNext(start(), '18:05', 8), 'bench-press', 'dumbbell-bench-press')
  const back = doNow(halfway, idOf(halfway, 'bench-press'), now)
  expect(currentExercise(back)?.exerciseId).toBe('bench-press')
  const benchDone = logNext(back, '18:35', 8)
  expect(currentExercise(benchDone)?.exerciseId).toBe('plank')
})

test('swap, do a set, and swap back: it’s still the number of sets you planned', () => {
  const back = swap(logNext(swap(start(), 'bench-press', 'dumbbell-bench-press'), '18:05', 8), 'dumbbell-bench-press', 'bench-press')
  const benchDone = logNext(back, '18:35', 8)
  expect(currentExercise(benchDone)?.exerciseId).toBe('plank')
  expect(again(benchDone)).toEqual([['bench-press', 2], ['plank', 1]])
})

test('swapping back to one you’d started goes on where you left off', () => {
  const halfway = swap(logNext(start(), '18:05', 8), 'bench-press', 'dumbbell-bench-press')
  const back = swap(halfway, 'dumbbell-bench-press', 'bench-press')
  expect(summary(back).slice(0, 1)).toEqual([
    { exerciseId: 'bench-press', sets: 2, skipped: false, swappedFrom: null, logged: 1 },
  ])
  expect(back.exercises).toHaveLength(2)
})

test('doing it again has everything you did some of, once', () => {
  const partway = logNext(start(), '18:05', 8)
  expect(again(skipExercise(partway, idOf(partway, 'bench-press'), now))).toEqual([['bench-press', 2], ['plank', 1]])

  const halfway = swap(partway, 'bench-press', 'dumbbell-bench-press')
  const wrongSet = halfway.exercises[0]?.logged[0]?.id ?? ''
  expect(again(finishSession(removeSet(halfway, wrongSet, now), now))).toEqual([['dumbbell-bench-press', 2], ['plank', 1]])
})

test('every time can’t put the same exercise in your workout twice', () => {
  // The plank isn't in today's workout any more, but it's still in the saved one.
  const session = swap(start(), 'plank', 'dead-bug')
  const bench = session.exercises[0]
  if (!bench) throw new Error('No bench press')
  expect(notForSwapping(session, bench)).not.toContain('plank')
  expect(notForSwapping(session, bench, upperBody)).toContain('plank')
})

test('every time changes the line it came from, even if the new one is somewhere else in the workout', () => {
  const session = swap(swap(start(), 'plank', 'dead-bug'), 'bench-press', 'plank')
  const plank = session.exercises[0]
  if (!plank) throw new Error('No plank')
  const workout = swapEveryTime(upperBody, plank, 'press-up', moment('18:10').now)
  expect(workout.exercises.map((line) => line.exerciseId)).toEqual(['press-up', 'plank'])
})

test('swapping a plank for reps and back still asks for 30 to 45 seconds', () => {
  const swapped = swap(start(), 'plank', 'dead-bug')
  const deadBug = swapped.exercises[1]
  if (!deadBug) throw new Error('No dead bug')
  const back = swapExercise(swapped, deadBug.id, 'plank', moment('18:12'), upperBody)
  expect(back.exercises[1]).toMatchObject({ exerciseId: 'plank', sets: 1, min: 30, max: 45 })

  const everyTime = swapEveryTime(upperBody, deadBug, 'dead-bug', moment('18:11').now, upperBody)
  const backEveryTime = swapEveryTime(everyTime, deadBug, 'plank', moment('18:12').now, upperBody)
  expect(backEveryTime.exercises).toEqual(upperBody.exercises)
})
