import type { WorkoutExercise } from '@workout/shared'

const SECONDS_A_SET = 45
const SECONDS_TO_SET_UP = 180

/** About how long a workout takes, to the next 5 minutes. */
export function workoutMinutes(exercises: Pick<WorkoutExercise, 'sets' | 'restSeconds'>[]): number {
  const lifting = exercises.reduce((total, { sets, restSeconds }) => total + sets * (SECONDS_A_SET + restSeconds), 0)
  return Math.ceil((lifting + SECONDS_TO_SET_UP) / 60 / 5) * 5
}
