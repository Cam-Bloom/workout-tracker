import { getExercise, type Exercise, type Session, type SessionExercise, type Workout, type WorkoutExercise } from '@workout/shared'
import { doNow, sharesSets, startedWith, type Moment } from './session.ts'

export type SetPlan = Pick<WorkoutExercise, 'sets' | 'min' | 'max' | 'restSeconds'>

/** What to offer instead of an exercise. */
export function swapsFor(session: Session, exercise: SessionExercise, workout?: Workout): Exercise[] {
  const taken = notForSwapping(session, exercise, workout)
  return getExercise(exercise.exerciseId)
    .swaps.filter((id) => !taken.includes(id))
    .map(getExercise)
}

/**
 * The ones already in today's workout. If you swapped halfway, you can still go back to the one you started with.
 * If you're swapping it in your saved workout too, that's the ones in there as well.
 */
export function notForSwapping(session: Session, exercise: SessionExercise, workout?: Workout): string[] {
  const today = session.exercises.filter((other) => other === exercise || !sharesSets(other, exercise))
  const planned = workout && plannedLine(workout, exercise)
  const everyTime = workout?.exercises.filter((line) => line !== planned) ?? []
  return [...today, ...everyTime].map(({ exerciseId }) => exerciseId)
}

/**
 * Does another exercise instead, for the sets you've got left. Any you've done are kept under the first one, so your
 * history stays true. `asPlanned` is your workout before you swapped anything, for when you swap back.
 */
export function swapExercise(
  session: Session,
  sessionExerciseId: string,
  newExerciseId: string,
  { now, newId }: Moment,
  asPlanned?: Workout,
): Session {
  const current = session.exercises.find(({ id }) => id === sessionExerciseId)
  const before = session.exercises.find((other) => other.exerciseId === newExerciseId)
  if (current && before && sharesSets(current, before)) return doNow(session, before.id, now)

  const exercises = session.exercises.flatMap((exercise): SessionExercise[] => {
    if (exercise !== current) return [exercise]

    const planned = exercise.swappedFrom ?? exercise.exerciseId
    const swapped: SessionExercise = {
      ...exercise,
      ...plannedSetsFor(newExerciseId, exercise, asPlanned),
      exerciseId: newExerciseId,
      swappedFrom: planned === newExerciseId ? null : planned,
    }
    if (exercise.logged.length === 0) return [swapped]

    return [
      { ...exercise, skipped: true },
      { ...swapped, id: newId(), carriesOnFrom: startedWith(exercise), logged: [] },
    ]
  })
  return { ...session, exercises, updatedAt: now }
}

/** The line in your saved workout that an exercise came from. There isn't one if you've changed the workout since. */
export function plannedLine(workout: Workout, { exerciseId, swappedFrom }: SessionExercise): WorkoutExercise | undefined {
  const find = (id: string | null) => workout.exercises.find((line) => line.exerciseId === id)
  return find(swappedFrom) ?? find(exerciseId)
}

/** The same swap in your saved workout, so it's there next time too. */
export function swapEveryTime(
  workout: Workout,
  exercise: SessionExercise,
  newExerciseId: string,
  now: string,
  asPlanned?: Workout,
): Workout {
  const planned = plannedLine(workout, exercise)
  const exercises = workout.exercises.map((line) =>
    line === planned ? { ...line, ...plannedSetsFor(newExerciseId, line, asPlanned), exerciseId: newExerciseId } : line,
  )
  return { ...workout, exercises, updatedAt: now }
}

/**
 * Keeps the sets, reps and rest you had. 30 to 45 seconds can't turn into 30 to 45 reps though, so those start again,
 * unless you're going back to one you had a plan for.
 */
function plannedSetsFor(exerciseId: string, current: WorkoutExercise, asPlanned?: Workout): SetPlan {
  const sameMeasure = getExercise(exerciseId).measure === getExercise(current.exerciseId).measure
  const planned = asPlanned?.exercises.find((line) => line.exerciseId === exerciseId)
  const { min, max, restSeconds } = sameMeasure ? current : (planned ?? usualSets(exerciseId))
  return { sets: current.sets, min, max, restSeconds }
}

/** What an exercise starts with when there's no plan for it. You can change it. */
export function usualSets(exerciseId: string): SetPlan {
  const { group, measure } = getExercise(exerciseId)
  if (measure === 'seconds') return { sets: 2, min: 20, max: 30, restSeconds: 45 }
  if (group === 'core') return { sets: 2, min: 10, max: 15, restSeconds: 45 }
  if (group === 'fast') return { sets: 3, min: 5, max: 5, restSeconds: 60 }
  return { sets: 3, min: 8, max: 12, restSeconds: 90 }
}
