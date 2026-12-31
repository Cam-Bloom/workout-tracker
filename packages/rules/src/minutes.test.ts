import { plans } from '@workout/shared'
import { expect, test } from 'vitest'
import { workoutMinutes } from './minutes.ts'

test('adds up the sets and rests, and rounds up to 5', () => {
  // 2 sets with 150 seconds of rest is 6.5 minutes, 1 set with 45 is 1.5, and 3 to set up. That's 11.
  expect(workoutMinutes([{ sets: 2, restSeconds: 150 }, { sets: 1, restSeconds: 45 }])).toBe(15)
})

test('is within 5 minutes of what the plans say', () => {
  for (const workout of plans.flatMap((plan) => plan.workouts)) {
    expect(Math.abs(workoutMinutes(workout.exercises) - workout.minutes), workout.id).toBeLessThanOrEqual(5)
  }
})
