import { getExercise } from '@workout/shared'
import { describe, expect, test } from 'vitest'
import { nextTarget } from './nextTarget.ts'

const bench = getExercise('bench-press') // a weight, goes up by 2.5 kg
const pullUp = getExercise('pull-up') // bodyweight plus some
const squatJump = getExercise('squat-jump') // bodyweight, in the "fast" group
const pallofPress = getExercise('pallof-press') // a weight, in the "core" group
const plank = getExercise('plank') // bodyweight, in seconds
const legPress = getExercise('leg-press') // goes up by 5 kg

const fiveToEight = { sets: 3, min: 5, max: 8 }

/** at(60, 8, 8, 7) is three sets at 60 kg. */
const at = (kg: number | null, ...amounts: number[]) => amounts.map((amount) => ({ kg, amount }))

describe('the rows in docs/mvp.md', () => {
  test('never done it: ask for a weight, and aim for the lowest reps', () => {
    expect(nextTarget(bench, fiveToEight, [])).toEqual({ kg: null, amounts: [5, 5, 5] })
  })

  test('60 kg for 8, 8, 7: one more rep on the last set', () => {
    expect(nextTarget(bench, fiveToEight, at(60, 8, 8, 7))).toEqual({ kg: 60, amounts: [8, 8, 8] })
  })

  test('60 kg for 8, 8, 8: more weight, and back to the lowest reps', () => {
    expect(nextTarget(bench, fiveToEight, at(60, 8, 8, 8))).toEqual({ kg: 62.5, amounts: [5, 5, 5] })
  })

  test('bodyweight for 7, 6, 6: one more rep on the first of the lowest', () => {
    expect(nextTarget(squatJump, fiveToEight, at(null, 7, 6, 6))).toEqual({ kg: null, amounts: [7, 7, 6] })
  })
})

describe('weight', () => {
  test('goes up by that exercise’s own step', () => {
    expect(nextTarget(legPress, fiveToEight, at(100, 8, 8, 8)).kg).toBe(105)
  })

  test('adds up without stray decimals', () => {
    expect(nextTarget({ ...bench, stepKg: 0.1 }, fiveToEight, at(0.2, 8, 8, 8)).kg).toBe(0.3)
  })

  test('never goes down by itself, even after a bad day', () => {
    expect(nextTarget(bench, fiveToEight, at(60, 3, 2, 2))).toEqual({ kg: 60, amounts: [3, 3, 2] })
  })

  test('starts at nothing added for exercises like pull-ups', () => {
    expect(nextTarget(pullUp, fiveToEight, [])).toEqual({ kg: 0, amounts: [5, 5, 5] })
  })

  test('is added to pull-ups the same way', () => {
    expect(nextTarget(pullUp, fiveToEight, at(0, 8, 8, 8))).toEqual({ kg: pullUp.stepKg, amounts: [5, 5, 5] })
  })

  test('never goes up by itself for fast and core exercises', () => {
    expect(nextTarget(pallofPress, fiveToEight, at(20, 8, 8, 8))).toEqual({ kg: 20, amounts: [8, 8, 8] })
    expect(nextTarget(pallofPress, fiveToEight, at(20, 8, 7, 7))).toEqual({ kg: 20, amounts: [8, 8, 7] })
  })
})

describe('reps', () => {
  test('stop at the highest number when there’s no weight to add', () => {
    expect(nextTarget(squatJump, fiveToEight, at(null, 8, 8, 8))).toEqual({ kg: null, amounts: [8, 8, 8] })
  })

  test('more than the highest number counts as hitting it', () => {
    expect(nextTarget(bench, fiveToEight, at(60, 12, 9, 8))).toEqual({ kg: 62.5, amounts: [5, 5, 5] })
    expect(nextTarget(bench, fiveToEight, at(60, 12, 8, 7))).toEqual({ kg: 60, amounts: [8, 8, 8] })
  })

  test('go up 5 at a time in seconds, and stop at the highest number', () => {
    const range = { sets: 2, min: 30, max: 45 }
    expect(nextTarget(plank, range, at(null, 30, 30)).amounts).toEqual([35, 30])
    expect(nextTarget(plank, range, at(null, 45, 42)).amounts).toEqual([45, 45])
    expect(nextTarget(plank, range, at(null, 45, 45)).amounts).toEqual([45, 45])
  })
})

describe('sets that weren’t all the same', () => {
  test('uses the heaviest weight, and counts lighter sets as the lowest reps', () => {
    const last = [...at(60, 8), ...at(55, 8, 8)]
    expect(nextTarget(bench, fiveToEight, last)).toEqual({ kg: 60, amounts: [8, 6, 5] })
  })

  test('counts skipped sets as the lowest reps, wherever they were', () => {
    expect(nextTarget(bench, fiveToEight, at(60, 8, 8))).toEqual({ kg: 60, amounts: [8, 8, 6] })
    const middleSkipped = [...at(60, 8), null, ...at(60, 7)]
    expect(nextTarget(bench, fiveToEight, middleSkipped)).toEqual({ kg: 60, amounts: [8, 6, 7] })
  })

  test('treats an exercise you skipped completely as never done', () => {
    expect(nextTarget(bench, fiveToEight, [null, null, null])).toEqual({ kg: null, amounts: [5, 5, 5] })
  })

  test('taking a set out of the workout doesn’t hide a bad one', () => {
    expect(nextTarget(bench, { ...fiveToEight, sets: 2 }, at(60, 8, 8, 6))).toEqual({ kg: 60, amounts: [8, 8] })
  })

  test('never aims higher than the highest number, even when it’s also the lowest', () => {
    const eightOnly = { sets: 3, min: 8, max: 8 }
    expect(nextTarget(bench, eightOnly, at(80, 8, 8))).toEqual({ kg: 80, amounts: [8, 8, 8] })
  })
})
