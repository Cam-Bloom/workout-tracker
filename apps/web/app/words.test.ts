import { weekOf } from '@workout/rules'
import { getExercise, plans, type LoggedSet } from '@workout/shared'
import { expect, test } from 'vitest'
import {
  clock,
  lastDoneInWords,
  lastTimeInWords,
  planLength,
  setInWords,
  setsInWords,
  setsAndReps,
  targetInWords,
  weekInWords,
  weightInWords,
} from './words'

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

test.each([
  { id: 'bench-press', kg: 60, amounts: [8, 8, 8], expected: 'Today: 60 kg for 8, all three sets' },
  { id: 'bench-press', kg: 60, amounts: [8, 8, 7], expected: 'Today: 60 kg for 8, 8 and 7' },
  { id: 'bench-press', kg: 60, amounts: [8], expected: 'Today: 60 kg for 8' },
  { id: 'bench-press', kg: null, amounts: [5, 5], expected: 'First time. Pick a weight you can do for 5 to 8' },
  { id: 'suitcase-carry', kg: null, amounts: [5], expected: 'First time. Pick a weight you can do for 5 to 8 seconds' },
  { id: 'dumbbell-bench-press', kg: 16, amounts: [8, 8], expected: 'Today: 16 kg each for 8, both sets' },
  { id: 'pull-up', kg: 0, amounts: [7, 7, 6], expected: 'Today: 7, 7 and 6' },
  { id: 'pull-up', kg: 5, amounts: [5, 5], expected: 'Today: +5 kg for 5, both sets' },
  { id: 'plank', kg: null, amounts: [30, 30], expected: 'Today: 30 seconds, both sets' },
])('$expected', ({ id, kg, amounts, expected }) => {
  expect(targetInWords(getExercise(id), { min: 5, max: 8 }, { kg, amounts })).toBe(expected)
})

test('says what you got last time, and the weight if it’s changed', () => {
  const bench = getExercise('bench-press')
  const lastTime = [{ kg: 60, amount: 8 }, null, { kg: 60, amount: 7 }]
  expect(lastTimeInWords(bench, lastTime, 60)).toBe('Last time you got 8 and 7')
  expect(lastTimeInWords(bench, lastTime, 62.5)).toBe('Last time you got 8 and 7 at 60 kg')
  expect(lastTimeInWords(bench, [], null)).toBe('')
})

test('says which sets were lighter', () => {
  const bench = getExercise('bench-press')
  const dropped = [
    { kg: 60, amount: 5 },
    { kg: 50, amount: 8 },
    { kg: 50, amount: 8 },
  ]
  expect(lastTimeInWords(bench, dropped, 60)).toBe('Last time you got 5 at 60 kg, 8 and 8 at 50 kg')
})

test('says when you had no extra weight, once today does', () => {
  const pullUp = getExercise('pull-up')
  expect(lastTimeInWords(pullUp, [{ kg: 0, amount: 10 }], 2.5)).toBe('Last time you got 10 with no extra weight')
  expect(lastTimeInWords(pullUp, [{ kg: 0, amount: 9 }], 0)).toBe('Last time you got 9')
})

test('says seconds for a timed exercise', () => {
  expect(lastTimeInWords(getExercise('plank'), [{ kg: null, amount: 30 }], null)).toBe('Last time you got 30 seconds')
})

test('writes a clock', () => {
  expect([0, 7, 102, 600].map(clock)).toEqual(['0:00', '0:07', '1:42', '10:00'])
})

test('says what you did in a set', () => {
  expect(setInWords(getExercise('bench-press'), { kg: 62.5, amount: 8 })).toBe('62.5 kg × 8')
  expect(setInWords(getExercise('pull-up'), { kg: 0, amount: 7 })).toBe('7 reps')
  expect(setInWords(getExercise('pull-up'), { kg: 0, amount: 1 })).toBe('1 rep')
  expect(setInWords(getExercise('suitcase-carry'), { kg: 20, amount: 30 })).toMatch(/ × 30 seconds$/)
  expect(setInWords(getExercise('plank'), { kg: null, amount: 30 })).toBe('30 seconds')
})

test('says everything you did in an exercise, in order', () => {
  const logged = (position: number, kg: number | null, amount: number): LoggedSet => ({
    id: `${position}`,
    position,
    targetKg: null,
    targetReps: null,
    targetSeconds: null,
    kg,
    reps: amount,
    seconds: null,
    loggedAt: '2027-01-04T18:00:00.000Z',
  })
  const bench = getExercise('bench-press')
  expect(setsInWords(bench, [logged(1, 60, 7), logged(0, 60, 8)])).toBe('60 kg: 8, 7')
  expect(setsInWords(bench, [logged(0, 60, 8), logged(1, 60, 8), logged(2, 55, 8)])).toBe('60 kg: 8, 8. 55 kg: 8')
  expect(setsInWords(getExercise('pull-up'), [logged(0, 0, 8), logged(1, 5, 6)])).toBe('8. +5 kg: 6')
  expect(setsInWords(getExercise('plank'), [logged(0, null, 30)])).toBe('30 seconds')
})

test('says which week it was', () => {
  const now = new Date(2027, 0, 13, 18)
  const week = (year: number, month: number, day: number) => weekInWords(weekOf(new Date(year, month, day).toISOString()), now.toISOString())
  expect(week(2027, 0, 11)).toBe('This week')
  expect(week(2027, 0, 10)).toBe('Last week')
  expect(week(2027, 0, 3)).toBe('Week of 28 December 2026')
  expect(weekInWords(weekOf(new Date(2027, 0, 5).toISOString()), new Date(2027, 1, 20).toISOString())).toBe('Week of 4 January')
})
