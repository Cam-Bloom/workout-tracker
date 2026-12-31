import data from '../../../data/exercises.json' with { type: 'json' }

export type Exercise = {
  id: string
  name: string
  group: 'legs' | 'push' | 'pull' | 'fast' | 'core'
  movement: string
  main: string
  also: string[]
  /** Each option is everything you need for it. Any one of them will do. */
  kit: string[][]
  load: 'weight' | 'added' | 'bodyweight' | 'band'
  /** How much the weight goes up. Empty when there's no weight to add. */
  stepKg: number | null
  measure: 'reps' | 'seconds'
  eachSide: boolean
  /** Exercise IDs to offer instead of this one. */
  swaps: string[]
}

// TypeScript reads JSON values as plain text, so "legs" is any string to it.
// exercises.test.ts checks every value, which is what makes this safe.
export const exercises = data as Exercise[]

const exercisesById = new Map(exercises.map((exercise) => [exercise.id, exercise]))

export function getExercise(id: string): Exercise {
  const exercise = exercisesById.get(id)
  if (!exercise) throw new Error(`There's no exercise called "${id}"`)
  return exercise
}
