import type { Session, Workout } from '@workout/shared'
import { loggedSets, LONGEST_BREAK } from './finished.ts'
import { isOver, lastLogged, setsLeft } from './session.ts'

/** The workout you started and didn't finish. One with nothing logged doesn't count, there's nothing to lose. */
export function unfinishedSession(sessions: Session[]): Session | undefined {
  return sessions
    .filter((session) => !isOver(session) && loggedSets(session).length > 0)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0]
}

/** Your last set wasn't long ago, so you're probably still at the gym. */
export function stillTraining(session: Session, now: string): boolean {
  const last = lastLogged(session)
  return last !== undefined && Date.parse(now) - Date.parse(last.set.loggedAt) < LONGEST_BREAK
}

/** How many sets there are, with any extra ones you've done. Leaves out what you skipped. */
export function plannedSets(session: Session): number {
  const stillToDo = session.exercises
    .filter((exercise) => !exercise.skipped)
    .reduce((total, exercise) => total + setsLeft(session, exercise), 0)
  return loggedSets(session).length + stillToDo
}

/** Nothing's really deleted, so a mistake can be put right, and other phones can be told about it later. */
export function throwAway<T extends Session | Workout>(saved: T, now: string): T {
  return { ...saved, deletedAt: now, updatedAt: now }
}
