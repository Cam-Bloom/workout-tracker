import { getExercise, type LoggedSet, type Session, type Workout, type WorkoutExercise } from '@workout/shared'
import { nextTarget, type DoneSet, type LastTime, type Target } from './nextTarget.ts'

/** Reps, or seconds if that's how the exercise is measured. */
export function amountOf(set: LoggedSet): number {
  return set.reps ?? set.seconds ?? 0
}

/** Finished workouts, newest first. The one you're doing now isn't in it, or any where you didn't log a set. */
export function finishedSessions(sessions: Session[]): Session[] {
  return sessions
    .filter((session) => session.finishedAt !== null && session.deletedAt === null)
    .filter((session) => session.exercises.some((exercise) => exercise.logged.length > 0))
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
}

/** Your sets from the last time you did any of an exercise. It's empty if you never have. */
export function lastTimeFor(exerciseId: string, sessions: Session[]): LastTime {
  for (const session of finishedSessions(sessions)) {
    const exercise = session.exercises.find((item) => item.exerciseId === exerciseId && item.logged.length > 0)
    if (exercise) return setsInPlace(exercise.logged, exercise.sets)
  }
  return []
}

/** What to aim for today in one exercise of a workout. */
export function targetFor(line: WorkoutExercise, sessions: Session[]): Target {
  return nextTarget(getExercise(line.exerciseId), line, lastTimeFor(line.exerciseId, sessions))
}

function setsInPlace(logged: LoggedSet[], planned: number): LastTime {
  const places = Math.max(planned, ...logged.map((set) => set.position + 1))
  return Array.from({ length: places }, (_, position): DoneSet | null => {
    const set = logged.find((item) => item.position === position)
    return set ? { kg: set.kg, amount: amountOf(set) } : null
  })
}

/** When you last did a workout. It's empty if you never have. */
export function lastDone(workoutId: string, sessions: Session[]): string | null {
  return finishedSessions(sessions).find((session) => session.workoutId === workoutId)?.startedAt ?? null
}

/** The one you've gone longest without comes first. Ones you've never done come before those, in your order. */
export function nextUpFirst(workouts: Workout[], sessions: Session[]): Workout[] {
  return workouts
    .filter((workout) => workout.deletedAt === null)
    .sort((a, b) => {
      const lastA = lastDone(a.id, sessions) ?? ''
      const lastB = lastDone(b.id, sessions) ?? ''
      return lastA.localeCompare(lastB) || a.position - b.position
    })
}
