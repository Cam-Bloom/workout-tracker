import type { LoggedSet, Session } from '@workout/shared'
import { targetFor } from './history.ts'

export function loggedSets(session: Session): LoggedSet[] {
  return session.exercises.flatMap((exercise) => exercise.logged)
}

/** How long a finished workout took, from when you pressed Start to your last set. */
export function sessionMinutes({ startedAt, finishedAt }: Session): number {
  const milliseconds = Date.parse(finishedAt ?? startedAt) - Date.parse(startedAt)
  return Math.max(1, Math.round(milliseconds / 60_000))
}

/** The exercises that get heavier next time, and what they go up to. */
export function goingUp(session: Session): { exerciseId: string; kg: number }[] {
  return session.exercises.flatMap((exercise) => {
    if (exercise.logged.length === 0) return []
    const { kg } = targetFor(exercise, [session])
    const heaviest = Math.max(...exercise.logged.map((set) => set.kg ?? 0))
    return kg !== null && kg > heaviest ? [{ exerciseId: exercise.exerciseId, kg }] : []
  })
}
