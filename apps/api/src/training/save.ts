import type { Session, Settings, Workout } from '@workout/shared'
import { and, eq, lt } from 'drizzle-orm'
import type { Database } from '../db/database.ts'
import { sessionExercises, sessions, sets, settings, workoutExercises, workouts } from '../db/schema.ts'

/** "already newer" is fine too: it was sent twice, or another phone has changed it since. */
export type Result = 'saved' | 'already newer' | 'not yours'

// Workouts are saved whole. So once the newest one's in, everything inside the old one is replaced.

export function saveWorkout(db: Database, userId: string, { exercises, ...workout }: Workout): Promise<Result> {
  const saving = db.transaction(async (tx) => {
    const isNewer = and(eq(workouts.userId, userId), lt(workouts.updatedAt, workout.updatedAt))
    const saved = await tx
      .insert(workouts)
      .values({ ...workout, userId })
      .onConflictDoUpdate({ target: workouts.id, set: workout, setWhere: isNewer })
      .returning({ id: workouts.id })

    if (saved.length === 0) {
      const mine = await tx.$count(workouts, and(eq(workouts.id, workout.id), eq(workouts.userId, userId)))
      return mine ? 'already newer' : 'not yours'
    }

    await tx.delete(workoutExercises).where(eq(workoutExercises.workoutId, workout.id))
    const lines = exercises.map((line, position) => ({ ...line, position, workoutId: workout.id }))
    if (lines.length > 0) await tx.insert(workoutExercises).values(lines)
    return 'saved'
  })
  return saving.catch(refuseTakenIds)
}

export function saveSession(db: Database, userId: string, { exercises, ...session }: Session): Promise<Result> {
  const saving = db.transaction(async (tx) => {
    const isNewer = and(eq(sessions.userId, userId), lt(sessions.updatedAt, session.updatedAt))
    const saved = await tx
      .insert(sessions)
      .values({ ...session, userId })
      .onConflictDoUpdate({ target: sessions.id, set: session, setWhere: isNewer })
      .returning({ id: sessions.id })

    if (saved.length === 0) {
      const mine = await tx.$count(sessions, and(eq(sessions.id, session.id), eq(sessions.userId, userId)))
      return mine ? 'already newer' : 'not yours'
    }

    // Its sets go with the exercises.
    await tx.delete(sessionExercises).where(eq(sessionExercises.sessionId, session.id))
    const lines = exercises.map((line, position) => ({ ...line, position, sessionId: session.id }))
    const logged = exercises.flatMap((line) => line.logged.map((set) => ({ ...set, sessionExerciseId: line.id })))
    if (lines.length > 0) await tx.insert(sessionExercises).values(lines)
    if (logged.length > 0) await tx.insert(sets).values(logged)
    return 'saved'
  })
  return saving.catch(refuseTakenIds)
}

export async function saveSettings(db: Database, userId: string, chosen: Settings): Promise<Result> {
  const saved = await db
    .insert(settings)
    .values({ ...chosen, userId })
    .onConflictDoUpdate({ target: settings.userId, set: chosen, setWhere: lt(settings.updatedAt, chosen.updatedAt) })
    .returning({ userId: settings.userId })
  return saved.length > 0 ? 'saved' : 'already newer'
}

/** Something inside it has an ID that's used somewhere else, maybe in someone else's workout. Nothing's been saved. */
function refuseTakenIds(error: unknown): Result {
  const reason = error instanceof Error ? error.cause : undefined
  const idIsTaken = typeof reason === 'object' && reason !== null && 'code' in reason && reason.code === '23505'
  if (idIsTaken) return 'not yours'
  throw error
}
