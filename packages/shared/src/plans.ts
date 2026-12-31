import data from '../../../data/plans.json' with { type: 'json' }

export type Plan = {
  id: string
  name: string
  /** How many days a week it's for. */
  days: number
  goals: ('muscle' | 'strength' | 'speed' | 'start')[]
  about: string
  workouts: PlanWorkout[]
}

export type PlanWorkout = {
  id: string
  name: string
  /** About how long it takes. */
  minutes: number
  exercises: PlanExercise[]
}

export type PlanExercise = {
  /** An exercise ID. */
  exercise: string
  sets: number
  /** The lowest and highest reps to aim for, or seconds if that's how it's measured. */
  min: number
  max: number
  restSeconds: number
}

// plans.test.ts checks every value, the same way as the exercises.
export const plans = data as Plan[]
