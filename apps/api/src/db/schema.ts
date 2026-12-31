import { relations } from 'drizzle-orm'
import { boolean, customType, date, index, integer, numeric, pgTable, text, uuid } from 'drizzle-orm/pg-core'
import { user } from './auth-schema.ts'

export * from './auth-schema.ts'

// These match docs/data.md, and the types in packages/shared/src/training.ts.
// enableRLS() with no rules means nobody gets in, except this API. Supabase can open tables to the internet by itself.

/** Goes in and comes out as text like "2027-01-04T18:30:00.000Z", the same as on the phone. */
const time = customType<{ data: string; driverData: string }>({
  dataType: () => 'timestamp (3) with time zone',
  fromDriver: (saved) => new Date(saved).toISOString(),
})

/** Two decimal places, never a float. */
const weight = () => numeric({ precision: 6, scale: 2, mode: 'number' })

/** Deleting your account deletes everything with your ID on it. */
const ownedBy = () =>
  text()
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' })

export const workouts = pgTable(
  'workouts',
  {
    id: uuid().primaryKey(),
    userId: ownedBy(),
    name: text().notNull(),
    position: integer().notNull(),
    fromPlan: text(),
    updatedAt: time().notNull(),
    deletedAt: time(),
  },
  (table) => [index().on(table.userId)],
).enableRLS()

export const workoutExercises = pgTable(
  'workout_exercises',
  {
    id: uuid().primaryKey(),
    workoutId: uuid()
      .notNull()
      .references(() => workouts.id, { onDelete: 'cascade' }),
    exerciseId: text().notNull(),
    position: integer().notNull(),
    sets: integer().notNull(),
    min: integer().notNull(),
    max: integer().notNull(),
    restSeconds: integer().notNull(),
  },
  (table) => [index().on(table.workoutId)],
).enableRLS()

export const sessions = pgTable(
  'sessions',
  {
    id: uuid().primaryKey(),
    userId: ownedBy(),
    // Postgres doesn't check this one's there, because a session can arrive before the workout it came from.
    workoutId: uuid(),
    name: text().notNull(),
    plannedFor: date(),
    startedAt: time().notNull(),
    finishedAt: time(),
    updatedAt: time().notNull(),
    deletedAt: time(),
  },
  (table) => [index().on(table.userId)],
).enableRLS()

export const sessionExercises = pgTable(
  'session_exercises',
  {
    id: uuid().primaryKey(),
    sessionId: uuid()
      .notNull()
      .references(() => sessions.id, { onDelete: 'cascade' }),
    exerciseId: text().notNull(),
    position: integer().notNull(),
    swappedFrom: text(),
    // The one you started with, if you swapped halfway. Postgres doesn't check it's there, because you can drop that one.
    carriesOnFrom: uuid(),
    skipped: boolean().notNull(),
    sets: integer().notNull(),
    min: integer().notNull(),
    max: integer().notNull(),
    restSeconds: integer().notNull(),
  },
  (table) => [index().on(table.sessionId)],
).enableRLS()

export const sets = pgTable(
  'sets',
  {
    id: uuid().primaryKey(),
    sessionExerciseId: uuid()
      .notNull()
      .references(() => sessionExercises.id, { onDelete: 'cascade' }),
    position: integer().notNull(),
    targetKg: weight(),
    targetReps: integer(),
    targetSeconds: integer(),
    kg: weight(),
    reps: integer(),
    seconds: integer(),
    loggedAt: time().notNull(),
  },
  (table) => [index().on(table.sessionExerciseId)],
).enableRLS()

/** One row for each person, once they've changed something. */
export const settings = pgTable('settings', {
  userId: ownedBy().primaryKey(),
  restStartsItself: boolean().notNull(),
  restSound: boolean().notNull(),
  updatedAt: time().notNull(),
}).enableRLS()

// What Drizzle needs to read a workout with everything in it. These don't change the tables.

export const workoutRelations = relations(workouts, ({ many }) => ({ exercises: many(workoutExercises) }))

export const workoutExerciseRelations = relations(workoutExercises, ({ one }) => ({
  workout: one(workouts, { fields: [workoutExercises.workoutId], references: [workouts.id] }),
}))

export const trainedRelations = relations(sessions, ({ many }) => ({ exercises: many(sessionExercises) }))

export const sessionExerciseRelations = relations(sessionExercises, ({ one, many }) => ({
  session: one(sessions, { fields: [sessionExercises.sessionId], references: [sessions.id] }),
  logged: many(sets),
}))

export const setRelations = relations(sets, ({ one }) => ({
  exercise: one(sessionExercises, { fields: [sets.sessionExerciseId], references: [sessionExercises.id] }),
}))
