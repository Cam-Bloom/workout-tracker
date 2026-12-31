import type { Session } from '@workout/shared'
import { expect, test } from 'vitest'
import { finishSession, logSet, startSession } from './session.ts'
import { swapExercise } from './swap.ts'
import { moment, upperBody } from './testData.ts'
import { changeRange, moveLine, newLines, newWorkout, saveEdits } from './workouts.ts'

const now = moment('18:00')

function finished(session: Session): Session {
  const bench = session.exercises[0]
  if (!bench) throw new Error('No exercises')
  const set = { kg: 60, amount: 8 }
  return finishSession(logSet(session, bench.id, { target: set, done: set }, now), now.now)
}

test('a new workout goes after the ones you have', () => {
  expect(newWorkout([], now).position).toBe(0)
  expect(newWorkout([{ ...upperBody, position: 4 }, upperBody], now).position).toBe(5)
})

test('changing a workout only saves what you changed', () => {
  const { name, exercises } = upperBody
  const without = exercises.slice(1)
  const onAnotherPhone = { ...upperBody, exercises: without }
  expect(saveEdits(onAnotherPhone, upperBody, { name: 'Push day', exercises }, now.now)).toEqual({
    ...upperBody,
    name: 'Push day',
    exercises: without,
    updatedAt: now.now,
  })

  const renamed = { ...upperBody, name: 'Push day' }
  expect(saveEdits(renamed, upperBody, { name, exercises: without }, now.now)).toMatchObject({ name: 'Push day', exercises: without })
})

test('an exercise you’ve never done starts on something sensible', () => {
  const lines = newLines(['back-squat', 'plank', 'box-jump', 'dead-bug'], [], now)
  expect(lines.map(({ exerciseId, sets, min, max, restSeconds }) => [exerciseId, sets, min, max, restSeconds])).toEqual([
    ['back-squat', 3, 8, 12, 90],
    ['plank', 2, 20, 30, 45],
    ['box-jump', 3, 5, 5, 60],
    ['dead-bug', 2, 10, 15, 45],
  ])
})

test('one you’ve done starts on the sets and reps you had last time', () => {
  const [line] = newLines(['bench-press'], [finished(startSession(upperBody, now))], now)
  expect(line).toMatchObject({ sets: 2, min: 5, max: 8, restSeconds: 150 })
})

test('it doesn’t count a swap, because that might only have been for the sets you had left', () => {
  const session = startSession(upperBody, now)
  const swapped = swapExercise(session, session.exercises[0]?.id ?? '', 'press-up', now)
  expect(newLines(['press-up'], [finished(swapped)], now)[0]).toMatchObject({ sets: 3, min: 8, max: 12 })
})

test('changing the fewest or the most pushes the other one if they’d cross', () => {
  const range = { min: 5, max: 8 }
  expect(changeRange(range, { min: 6 })).toEqual({ min: 6, max: 8 })
  expect(changeRange(range, { min: 9 })).toEqual({ min: 9, max: 9 })
  expect(changeRange(range, { max: 4 })).toEqual({ min: 4, max: 4 })
})

test('moving a line shuffles the rest along, and can’t go off either end', () => {
  const lines = newLines(['back-squat', 'bench-press', 'plank'], [], now)
  const moved = (from: number, to: number) => moveLine(lines, from, to).map((line) => line.exerciseId)
  expect(moved(0, 2)).toEqual(['bench-press', 'plank', 'back-squat'])
  expect(moved(2, 0)).toEqual(['plank', 'back-squat', 'bench-press'])
  expect(moved(0, -1)).toEqual(['back-squat', 'bench-press', 'plank'])
  expect(moved(2, 3)).toEqual(['back-squat', 'bench-press', 'plank'])
})
