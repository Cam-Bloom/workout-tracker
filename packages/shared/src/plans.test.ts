import { describe, expect, test } from 'vitest'
import { getExercise } from './exercises.ts'
import { plans } from './plans.ts'

const workouts = plans.flatMap((plan) => plan.workouts)

test('no two plans, and no two workouts, have the same ID', () => {
  expect(new Set(plans.map((plan) => plan.id)).size).toBe(plans.length)
  expect(new Set(workouts.map((workout) => workout.id)).size).toBe(workouts.length)
})

describe.each(plans)('$id', (plan) => {
  test('only uses values the types allow', () => {
    expect(plan.days).toBeGreaterThan(0)
    expect(plan.goals.length).toBeGreaterThan(0)
    for (const goal of plan.goals) expect(['muscle', 'strength', 'speed', 'start']).toContain(goal)
  })
})

describe.each(workouts)('$id', (workout) => {
  test('only has exercises that exist, with numbers that make sense', () => {
    expect(workout.minutes).toBeGreaterThan(0)
    for (const item of workout.exercises) {
      expect(getExercise(item.exercise).id).toBe(item.exercise)
      expect(item.sets).toBeGreaterThan(0)
      expect(item.min).toBeGreaterThan(0)
      expect(item.max).toBeGreaterThanOrEqual(item.min)
      expect(item.restSeconds).toBeGreaterThan(0)
    }
  })
})
