import type { Plan, Workout } from '@workout/shared'
import type { Moment } from './session.ts'
import { positionAfter } from './workouts.ts'

/** Copies a plan's workouts, to go after the ones you have. They're yours, so changing them doesn't change the plan. */
export function copyPlan(plan: Plan, workouts: Workout[], { now, newId }: Moment): Workout[] {
  const first = positionAfter(workouts)
  return plan.workouts.map((workout, index) => ({
    id: newId(),
    name: workout.name,
    position: first + index,
    fromPlan: workout.id,
    updatedAt: now,
    deletedAt: null,
    exercises: workout.exercises.map(({ exercise, ...rest }) => ({ ...rest, id: newId(), exerciseId: exercise })),
  }))
}

/** Whether you already have any of a plan's workouts. */
export function hasPlan(plan: Plan, workouts: Workout[]): boolean {
  const planWorkoutIds = plan.workouts.map((workout) => workout.id)
  return workouts.some(
    ({ fromPlan, deletedAt }) => deletedAt === null && fromPlan !== null && planWorkoutIds.includes(fromPlan),
  )
}
