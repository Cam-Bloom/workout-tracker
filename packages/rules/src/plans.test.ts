import { plans } from '@workout/shared'
import { expect, test } from 'vitest'
import { copyPlan, hasPlan } from './plans.ts'
import { moment, upperBody } from './testData.ts'

const plan = plans[0]
if (!plan) throw new Error('No plans')

test('copies every workout and exercise, after the ones you have', () => {
  const copies = copyPlan(plan, [{ ...upperBody, position: 4 }], moment('18:00'))
  expect(copies.map(({ name, position }) => ({ name, position }))).toEqual([
    { name: 'Full body 1', position: 5 },
    { name: 'Full body 2', position: 6 },
  ])
  expect(copies[0]?.fromPlan).toBe(plan.workouts[0]?.id)
  const first = plan.workouts[0]?.exercises[0]
  expect(copies[0]?.exercises[0]).toEqual({
    id: expect.any(String),
    exerciseId: first?.exercise,
    sets: first?.sets,
    min: first?.min,
    max: first?.max,
    restSeconds: first?.restSeconds,
  })
})

test('gives everything its own ID', () => {
  const copies = copyPlan(plan, [], moment('18:00'))
  const ids = copies.flatMap((workout) => [workout.id, ...workout.exercises.map((exercise) => exercise.id)])
  expect(new Set(ids).size).toBe(ids.length)
})

test('knows when you already have a plan, and when you’ve deleted it', () => {
  const copies = copyPlan(plan, [], moment('18:00'))
  expect(hasPlan(plan, copies)).toBe(true)
  expect(hasPlan(plan, [upperBody])).toBe(false)
  expect(hasPlan(plan, copies.map((copy) => ({ ...copy, deletedAt: moment('19:00').now })))).toBe(false)
})
