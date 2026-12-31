import { amountOf, loggedSets, sessionMinutes, weekOf, type LastTime, type Target } from '@workout/rules'
import {
  getExercise,
  type Exercise,
  type LoggedSet,
  type PlanExercise,
  type PlanWorkout,
  type Session,
  type WorkoutExercise,
} from '@workout/shared'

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
  return exercise.load === 'added' ? `+${kg} kg` : `${kg} ${weightLabel(exercise)}`
}

/** What goes with a weight you can change, like "kg each". */
export function weightLabel(exercise: Exercise): string {
  if (exercise.load === 'added') return 'kg added'
  return usesPair(exercise) ? 'kg each' : 'kg'
}

/** Like "reps", or "seconds each side". */
export function amountLabel({ measure, eachSide }: Exercise): string {
  return `${measure}${eachSide ? ' each side' : ''}`
}

/** Like "Dumbbells, bench", or "Bench or box" if either will do. */
export function kitInWords({ kit }: Pick<Exercise, 'kit'>): string {
  const options = kit.map((option) => option.join(', ')).join(' or ')
  return options ? options.charAt(0).toUpperCase() + options.slice(1) : 'No kit'
}

/** Two dumbbells or kettlebells. The weight we save is for one of them. */
function usesPair(exercise: Exercise): boolean {
  return exercise.kit.some((option) => option.includes('dumbbells') || option.includes('kettlebells'))
}

/** Like "Tue 22 Dec", on your phone's clock. */
export function shortDay(time: string): string {
  const day = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
  return day.format(new Date(time)).replace(',', '')
}

/** Like "Mon 4 Jan, 14 sets in 42 minutes". */
export function sessionInWords(session: Session): string {
  const sets = count(loggedSets(session).length, 'set')
  return `${shortDay(session.startedAt)}, ${sets} in ${count(sessionMinutes(session), 'minute')}`
}

/** Like "This week", or "Week of 14 December". It has the year too, if that's changed. */
export function weekInWords(week: string, now: string): string {
  const weekAgo = new Date(now)
  weekAgo.setDate(weekAgo.getDate() - 7)
  if (week === weekOf(now)) return 'This week'
  if (week === weekOf(weekAgo.toISOString())) return 'Last week'

  const monday = new Date(week)
  const sameYear = monday.getFullYear() === new Date(now).getFullYear()
  const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: sameYear ? undefined : 'numeric' })
  return `Week of ${day.format(monday)}`
}

export function lastDoneInWords(time: string | null): string {
  return time === null ? 'Not done yet' : `Last done ${shortDay(time)}`
}

/** Like "Today: 60 kg for 8, all three sets", or "Today: 60 kg for 8, 8 and 7". */
export function targetInWords(exercise: Exercise, { min, max }: Pick<Range, 'min' | 'max'>, target: Target): string {
  if (exercise.load === 'weight' && target.kg === null) {
    return `First time. Pick a weight you can do for ${min === max ? min : `${min} to ${max}`}${unit(exercise)}`
  }
  const hasWeight = exercise.load === 'weight' || (exercise.load === 'added' && target.kg !== 0)
  const weight = hasWeight ? `${weightInWords(exercise, target.kg)} for ` : ''
  return `Today: ${weight}${amountsInWords(exercise, target.amounts)}`
}

/** Like "Last time you got 8, 8 and 7". It says the weights too, unless they were all the same as today's. */
export function lastTimeInWords(exercise: Exercise, lastTime: LastTime, todayKg: number | null): string {
  const done = lastTime.filter((set) => set !== null)
  if (done.length === 0) return ''

  const amountsAt = (kg: number | null) =>
    listInWords(done.filter((set) => set.kg === kg).map((set) => set.amount)) + unit(exercise)
  const weights = [...new Set(done.map((set) => set.kg))]
  if (weights.length === 1 && weights[0] === todayKg) return `Last time you got ${amountsAt(todayKg)}`

  const atEachWeight = weights.map(
    (kg) => `${amountsAt(kg)} ${kg ? `at ${weightInWords(exercise, kg)}` : 'with no extra weight'}`,
  )
  return `Last time you got ${atEachWeight.join(', ')}`
}

function amountsInWords(exercise: Exercise, amounts: number[]): string {
  const allSame = new Set(amounts).size === 1
  if (!allSame) return `${listInWords(amounts)}${unit(exercise)}`
  return `${amounts[0]}${unit(exercise)}${everySet[amounts.length] ?? `, all ${amounts.length} sets`}`
}

/** A number by itself always means reps. */
function unit(exercise: Exercise): string {
  return exercise.measure === 'seconds' ? ' seconds' : ''
}

const everySet: Record<number, string> = { 1: '', 2: ', both sets', 3: ', all three sets', 4: ', all four sets' }

/** Like "8, 8 and 7". */
export function listInWords(items: (string | number)[]): string {
  const last = items.at(-1) ?? ''
  return items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${last}` : `${last}`
}

/** Like "1:42" or "0:07". */
export function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

/** What you did in one set, like "60 kg × 8" or "30 seconds". */
export function setInWords(exercise: Exercise, { kg, amount }: { kg: number | null; amount: number }): string {
  const timed = exercise.measure === 'seconds'
  const did = count(amount, timed ? 'second' : 'rep')
  return kg ? `${weightInWords(exercise, kg)} × ${timed ? did : amount}` : did
}

/** Everything you did in an exercise, like "60 kg: 8, 8, 7", or "60 kg: 8, 8. 55 kg: 8" if you changed the weight. */
export function setsInWords(exercise: Exercise, logged: LoggedSet[]): string {
  const inOrder = [...logged].sort((a, b) => a.position - b.position)
  const unit = exercise.measure === 'seconds' ? ' seconds' : ''
  const weights = [...new Set(inOrder.map((set) => set.kg))]
  return weights
    .map((kg) => {
      const amounts = inOrder.filter((set) => set.kg === kg).map(amountOf).join(', ')
      return kg ? `${weightInWords(exercise, kg)}: ${amounts}${unit}` : `${amounts}${unit}`
    })
    .join('. ')
}
