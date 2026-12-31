import { getExercise, type Exercise, type PlanExercise, type PlanWorkout, type WorkoutExercise } from '@workout/shared'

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

/** Like "60 kg", "16 kg each", "+5 kg" or "Bodyweight". It's empty if you haven't picked a weight yet. */
export function weightInWords(exercise: Exercise, kg: number | null): string {
  if (exercise.load === 'band') return 'Band'
  if (exercise.load === 'bodyweight' || (exercise.load === 'added' && !kg)) return 'Bodyweight'
  if (kg === null) return ''
  if (exercise.load === 'added') return `+${kg} kg`
  return usesPair(exercise) ? `${kg} kg each` : `${kg} kg`
}

/** Two dumbbells or kettlebells. The weight we save is for one of them. */
export function usesPair(exercise: Exercise): boolean {
  return exercise.kit.some((option) => option.includes('dumbbells') || option.includes('kettlebells'))
}

/** Like "Tue 22 Dec", on your phone's clock. */
export function shortDay(time: string): string {
  const day = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
  return day.format(new Date(time)).replace(',', '')
}

export function lastDoneInWords(time: string | null): string {
  return time === null ? 'Not done yet' : `Last done ${shortDay(time)}`
}
