import type { Session, Settings, Workout } from '@workout/shared'
import { eq } from 'drizzle-orm'
import type { Database } from '../db/database.ts'
import { sessions, settings, workouts } from '../db/schema.ts'

type Training = { workouts: Workout[]; sessions: Session[]; settings: Settings | null }

/** Everything you've got, including what's marked as deleted. A phone that's been offline needs to know about those. */
export async function readTraining(db: Database, userId: string): Promise<Training> {
  const [mine, trained, chosen] = await Promise.all([
    db.query.workouts.findMany({
      where: eq(workouts.userId, userId),
      columns: { userId: false },
      with: {
        exercises: {
          columns: { workoutId: false, position: false },
          orderBy: (line, { asc }) => asc(line.position),
        },
      },
    }),
    db.query.sessions.findMany({
      where: eq(sessions.userId, userId),
      columns: { userId: false },
      with: {
        exercises: {
          columns: { sessionId: false, position: false },
          orderBy: (line, { asc }) => asc(line.position),
          with: { logged: { columns: { sessionExerciseId: false }, orderBy: (set, { asc }) => asc(set.position) } },
        },
      },
    }),
    db.query.settings.findFirst({ where: eq(settings.userId, userId), columns: { userId: false } }),
  ])
  return { workouts: mine, sessions: trained, settings: chosen ?? null }
}
