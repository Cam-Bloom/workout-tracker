import type { Session } from '@workout/shared'
import { finishedSessions } from './history.ts'

/** Midnight on the Monday of that week, on your phone's clock. So Sunday night and Monday morning are different weeks. */
export function weekOf(time: string): string {
  const day = new Date(time)
  const daysSinceMonday = (day.getDay() + 6) % 7
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() - daysSinceMonday).toISOString()
}

type Week = { week: string; sessions: Session[] }

/** Finished workouts by week, with the newest first. */
export function byWeek(sessions: Session[]): Week[] {
  const weeks: Week[] = []
  for (const session of finishedSessions(sessions)) {
    const week = weekOf(session.startedAt)
    const latest = weeks.at(-1)
    if (latest?.week === week) latest.sessions.push(session)
    else weeks.push({ week, sessions: [session] })
  }
  return weeks
}
