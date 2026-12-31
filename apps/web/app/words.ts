import { getExercise, type PlanExercise, type PlanWorkout, type WorkoutExercise } from '@workout/shared'

// How things are written on screen, so they're the same everywhere.

type Range = Pick<WorkoutExercise, 'exerciseId' | 'sets' | 'min' | 'max'>

/** Like "3 sets of 5 to 8", or "2 sets of 20 seconds each side". */
export function setsAndReps({ exerciseId, sets, min, max }: Range): string {
  const { measure, eachSide } = getExercise(exerciseId)
  const amount = min === max ? `${min}` : `${min} to ${max}`
  const unit = measure === 'seconds' ? ' seconds' : eachSide ? ' reps' : ''
  return `${count(sets, 'set')} of ${amount}${unit}${eachSide ? ' each side' : ''}`
}

/** The same, for an exercise that's still in a plan. */
export function planSetsAndReps({ exercise, ...range }: PlanExercise): string {
  return setsAndReps({ ...range, exerciseId: exercise })
}

/** Like "4 workouts, 35 to 40 minutes each". */
export function planLength(workouts: PlanWorkout[]): string {
  const minutes = workouts.map((workout) => workout.minutes)
  const [shortest, longest] = [Math.min(...minutes), Math.max(...minutes)]
  const length = shortest === longest ? `about ${longest}` : `${shortest} to ${longest}`
  return `${count(workouts.length, 'workout')}, ${length} minutes each`
}

export function count(number: number, thing: string): string {
  return `${number} ${thing}${number === 1 ? '' : 's'}`
}
