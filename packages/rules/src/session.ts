import {
  getExercise,
  type LoggedSet,
  type Session,
  type SessionExercise,
  type Workout,
  type WorkoutExercise,
} from '@workout/shared'

// Every function here takes a session and gives back a changed copy. None of them save it.
// The time and the IDs are passed in, so the tests can choose them.

export type Moment = { now: string; newId: () => string }

/** What you did in a set. The amount is reps, or seconds if that's how the exercise is measured. */
export type SetNumbers = { kg: number | null; amount: number }

/** What a session copies. There's no `id` if you're picking exercises as you go. */
export type Startable = Pick<Workout, 'name' | 'exercises'> & { id: string | null }

export const emptyWorkout: Startable = { id: null, name: 'Workout', exercises: [] }

export function startSession(workout: Startable, { now, newId }: Moment): Session {
  return {
    id: newId(),
    workoutId: workout.id,
    name: workout.name,
    plannedFor: null,
    startedAt: now,
    finishedAt: null,
    updatedAt: now,
    deletedAt: null,
    exercises: workout.exercises.map((line) => notStarted({ ...line, id: newId() })),
  }
}

const notStarted = (line: WorkoutExercise): SessionExercise => ({ ...line, skipped: false, swappedFrom: null, logged: [] })

/** Puts more exercises at the end. */
export function addExercises(session: Session, lines: WorkoutExercise[], now: string): Session {
  return { ...session, exercises: [...session.exercises, ...lines.map(notStarted)], updatedAt: now }
}

/** The same exercises again, with new targets. It keeps your swaps, and leaves out anything you skipped. */
export function sameAgain({ workoutId, name, exercises }: Session): Startable {
  // If you swapped halfway, the new one only had the sets that were left. This adds the ones before it back on.
  const setsBefore = ({ swappedFrom }: SessionExercise) =>
    exercises
      .filter((other) => other.skipped && (other.swappedFrom ?? other.exerciseId) === swappedFrom)
      .reduce((total, other) => total + other.logged.length, 0)

  const lines = exercises
    .filter((exercise) => !exercise.skipped)
    .map((exercise) => {
      const { id, exerciseId, sets, min, max, restSeconds } = exercise
      return { id, exerciseId, sets: sets + setsBefore(exercise), min, max, restSeconds }
    })
  return { id: workoutId, name, exercises: lines }
}

/** Finished, or thrown away. Either way there's nothing left to log in it. */
export function isOver(session: Session): boolean {
  return session.finishedAt !== null || session.deletedAt !== null
}

/**
 * One more set of an exercise you've finished. It isn't saved until you've done it, so changing your mind doesn't leave
 * a set you skipped. It counts while you still have `after` sets logged, so it's over once you log it, and back if you
 * take it back.
 */
export type ExtraSet = { sessionExerciseId: string; after: number }

/** The one you asked to do an extra set of, or the first with sets left to do. There isn't one when the workout's done. */
export function currentExercise(session: Session, extra?: ExtraSet): SessionExercise | undefined {
  const isExtra = ({ id, logged }: SessionExercise) => id === extra?.sessionExerciseId && logged.length === extra.after
  return session.exercises.find(isExtra) ?? session.exercises.find(hasSetsLeft)
}

export function hasSetsLeft(exercise: SessionExercise): boolean {
  return !exercise.skipped && exercise.logged.length < exercise.sets
}

/** The set you did most recently, and the exercise it was for. */
export function lastLogged(session: Session): { exercise: SessionExercise; set: LoggedSet } | undefined {
  const all = session.exercises.flatMap((exercise) => exercise.logged.map((set) => ({ exercise, set })))
  return all.reduce<(typeof all)[number] | undefined>(
    (latest, entry) => (!latest || entry.set.loggedAt >= latest.set.loggedAt ? entry : latest),
    undefined,
  )
}

/** When your rest is over, in milliseconds. It's worked out from your last set, so closing the app doesn't lose it. */
export function restEnds(session: Session): number | undefined {
  const last = lastLogged(session)
  return last && Date.parse(last.set.loggedAt) + last.exercise.restSeconds * 1000
}

export function logSet(
  session: Session,
  sessionExerciseId: string,
  numbers: { target: SetNumbers; done: SetNumbers },
  { now, newId }: Moment,
): Session {
  return changeExercise(session, sessionExerciseId, now, (exercise) => {
    const { target, done } = numbers
    const inSeconds = getExercise(exercise.exerciseId).measure === 'seconds'
    const set: LoggedSet = {
      id: newId(),
      position: nextPlace(exercise),
      targetKg: target.kg,
      targetReps: inSeconds ? null : target.amount,
      targetSeconds: inSeconds ? target.amount : null,
      kg: done.kg,
      reps: inSeconds ? null : done.amount,
      seconds: inSeconds ? done.amount : null,
      loggedAt: now,
    }
    return { ...exercise, logged: [...exercise.logged, set] }
  })
}

/** Where the next set goes: 0 for the first. If you took an earlier set out, it's that one's place. */
export function nextPlace(exercise: SessionExercise): number {
  const taken = new Set(exercise.logged.map((set) => set.position))
  let place = 0
  while (taken.has(place)) place += 1
  return place
}

/** Changes what you did in a set, and leaves its target and time alone. */
export function fixSet(session: Session, setId: string, done: SetNumbers, now: string): Session {
  const exercise = exerciseWithSet(session, setId)
  return changeExercise(session, exercise.id, now, () => ({
    ...exercise,
    logged: exercise.logged.map((set) => {
      if (set.id !== setId) return set
      const inSeconds = set.seconds !== null
      return { ...set, kg: done.kg, reps: inSeconds ? null : done.amount, seconds: inSeconds ? done.amount : null }
    }),
  }))
}

/** If you'd skipped the exercise, this brings it back. Otherwise you couldn't log the set again. */
export function removeSet(session: Session, setId: string, now: string): Session {
  const exercise = exerciseWithSet(session, setId)
  return changeExercise(session, exercise.id, now, () => ({
    ...exercise,
    skipped: false,
    logged: exercise.logged.filter((set) => set.id !== setId),
  }))
}

export function skipExercise(session: Session, sessionExerciseId: string, now: string): Session {
  return changeExercise(session, sessionExerciseId, now, (exercise) => ({ ...exercise, skipped: true }))
}

/**
 * Moves an exercise so it's the next one to do, and brings it back if you'd skipped it.
 * The order is saved with the workout, so if you close the app you're still on the one you picked.
 */
export function doNow(session: Session, sessionExerciseId: string, now: string): Session {
  const chosen = session.exercises.find((exercise) => exercise.id === sessionExerciseId)
  if (!chosen) throw new Error(`There's no exercise "${sessionExerciseId}" in this workout`)

  const others = session.exercises.filter((exercise) => exercise !== chosen)
  const next = others.findIndex(hasSetsLeft)
  const place = next === -1 ? others.length : next
  const exercises = others.toSpliced(place, 0, { ...chosen, skipped: false })
  return { ...session, exercises, updatedAt: now }
}

/** Ends at your last set, not now. Otherwise a workout you forgot to finish would last three days. */
export function finishSession(session: Session, now: string): Session {
  return { ...session, finishedAt: lastLogged(session)?.set.loggedAt ?? now, updatedAt: now }
}

function changeExercise(
  session: Session,
  sessionExerciseId: string,
  now: string,
  change: (exercise: SessionExercise) => SessionExercise,
): Session {
  return {
    ...session,
    updatedAt: now,
    exercises: session.exercises.map((exercise) => (exercise.id === sessionExerciseId ? change(exercise) : exercise)),
  }
}

function exerciseWithSet(session: Session, setId: string): SessionExercise {
  const exercise = session.exercises.find(({ logged }) => logged.some((set) => set.id === setId))
  if (!exercise) throw new Error(`There's no set "${setId}" in this workout`)
  return exercise
}
