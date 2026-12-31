import type { LoggedSet, Session, Workout } from '@workout/shared'
import { targetFor } from './history.ts'
import { removeSet } from './session.ts'

export function loggedSets(session: Session): LoggedSet[] {
  return session.exercises.flatMap((exercise) => exercise.logged)
}

/**
 * Leaves the last set, because a workout with nothing in it isn't in your history. It also does nothing if the set's
 * gone already, so a second tap is fine.
 */
export function removeFinishedSet(session: Session, setId: string, now: string): Session {
  const sets = loggedSets(session)
  const canRemove = sets.length > 1 && sets.some(({ id }) => id === setId)
  return canRemove ? removeSet(session, setId, now) : session
}

/** Longer than this between two sets means you left, and came back to it later. */
export const LONGEST_BREAK = 2 * 60 * 60 * 1000

/** How long a workout took, from when you pressed Start to your last set. Leaves out any time you were away. */
export function sessionMinutes(session: Session): number {
  const times = [session.startedAt, ...loggedSets(session).map((set) => set.loggedAt)].map(Date.parse).sort((a, b) => a - b)
  const gaps = times.slice(1).map((time, index) => time - (times[index] ?? time))
  const milliseconds = gaps.filter((gap) => gap < LONGEST_BREAK).reduce((total, gap) => total + gap, 0)
  return Math.max(1, Math.round(milliseconds / 60_000))
}

/**
 * The exercises that get heavier next time, and what they go up to. If you've still got the workout, it goes by what's
 * in that, because you might have swapped something just for today.
 */
export function goingUp(session: Session, workout?: Workout): { exerciseId: string; kg: number }[] {
  const nextTime = workout?.exercises ?? session.exercises
  return session.exercises.flatMap((exercise) => {
    const line = nextTime.find(({ exerciseId }) => exerciseId === exercise.exerciseId)
    if (exercise.logged.length === 0 || !line) return []
    const { kg } = targetFor(line, [session])
    const heaviest = Math.max(...exercise.logged.map((set) => set.kg ?? 0))
    return kg !== null && kg > heaviest ? [{ exerciseId: exercise.exerciseId, kg }] : []
  })
}
