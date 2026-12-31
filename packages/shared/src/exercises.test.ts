import { describe, expect, test } from 'vitest'
import { exercises, getExercise } from './exercises.ts'

const ids = exercises.map((exercise) => exercise.id)

test('no two exercises have the same ID', () => {
  expect(new Set(ids).size).toBe(ids.length)
})

describe.each(exercises)('$id', (exercise) => {
  test('only uses values the types allow', () => {
    expect(['legs', 'push', 'pull', 'fast', 'core']).toContain(exercise.group)
    expect(['weight', 'added', 'bodyweight', 'band']).toContain(exercise.load)
    expect(['reps', 'seconds']).toContain(exercise.measure)
    expect(typeof exercise.eachSide).toBe('boolean')
    expect(exercise.name).not.toBe('')
    expect(exercise.main).not.toBe('')
  })

  test('says how much to go up by only when it has a weight', () => {
    const hasWeight = exercise.load === 'weight' || exercise.load === 'added'
    if (hasWeight) expect(exercise.stepKg).toBeGreaterThan(0)
    else expect(exercise.stepKg).toBeNull()
  })

  test('only swaps for other exercises that exist, three at most', () => {
    expect(exercise.swaps.length).toBeLessThanOrEqual(3)
    expect(exercise.swaps).not.toContain(exercise.id)
    for (const swap of exercise.swaps) expect(ids).toContain(swap)
  })
})

test('finds an exercise by its ID, and says so when there isn’t one', () => {
  expect(getExercise('bench-press').name).toBe('Bench press')
  expect(() => getExercise('nope')).toThrow('There\'s no exercise called "nope"')
})

test('the weight on an assisted pull-up machine helps you, so it isn’t one to go up in', () => {
  expect(getExercise('machine-assisted-pull-up').load).toBe('bodyweight')
})
