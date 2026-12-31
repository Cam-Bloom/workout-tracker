import { plans } from '@workout/shared'
import { expect, test } from 'vitest'
import { planLength, setsAndReps } from './words'

test.each([
  { exerciseId: 'bench-press', sets: 3, min: 5, max: 8, expected: '3 sets of 5 to 8' },
  { exerciseId: 'bench-press', sets: 1, min: 15, max: 15, expected: '1 set of 15' },
  { exerciseId: 'one-arm-dumbbell-row', sets: 2, min: 8, max: 12, expected: '2 sets of 8 to 12 reps each side' },
  { exerciseId: 'plank', sets: 2, min: 30, max: 45, expected: '2 sets of 30 to 45 seconds' },
  { exerciseId: 'side-plank', sets: 2, min: 20, max: 20, expected: '2 sets of 20 seconds each side' },
])('$expected', ({ expected, ...range }) => {
  expect(setsAndReps(range)).toBe(expected)
})

test('says how long a plan’s workouts are', () => {
  const lengths = Object.fromEntries(plans.map((plan) => [plan.id, planLength(plan.workouts)]))
  expect(lengths['upper-legs-4']).toBe('4 workouts, 35 to 40 minutes each')
  expect(lengths['full-body-3']).toBe('3 workouts, about 40 minutes each')
})
