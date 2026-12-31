import { getExercise, plans } from '@workout/shared'
import { expect, test } from 'vitest'
import { lastDoneInWords, planLength, setsAndReps, weightInWords } from './words'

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

test.each([
  { id: 'bench-press', kg: 62.5, expected: '62.5 kg' },
  { id: 'bench-press', kg: null, expected: '' },
  { id: 'dumbbell-bench-press', kg: 16, expected: '16 kg each' },
  { id: 'one-arm-dumbbell-row', kg: 24, expected: '24 kg' },
  { id: 'pull-up', kg: 0, expected: 'Bodyweight' },
  { id: 'pull-up', kg: 5, expected: '+5 kg' },
  { id: 'press-up', kg: null, expected: 'Bodyweight' },
])('$id at $kg is "$expected"', ({ id, kg, expected }) => {
  expect(weightInWords(getExercise(id), kg)).toBe(expected)
})

test('says when you last did something', () => {
  expect(lastDoneInWords('2026-12-22T18:00:00.000Z')).toBe('Last done Tue 22 Dec')
  expect(lastDoneInWords(null)).toBe('Not done yet')
})
