import type { Session, Settings, Workout } from '@workout/shared'
import { z } from 'zod'

// What the API lets in. The limits are far above what anyone would do, and match the columns in db/schema.ts.
// Any field that isn't here is left out.

const id = z.uuid()
const exerciseId = z.string().min(1).max(100)
const name = z.string().min(1).max(100)
const time = z.iso.datetime()
const count = z.int().min(0).max(99_999)
const weight = z.number().min(0).max(9999.99)

const line = z.object({ id, exerciseId, sets: count, min: count, max: count, restSeconds: count })

const loggedSet = z.object({
  id,
  position: count,
  targetKg: weight.nullable(),
  targetReps: count.nullable(),
  targetSeconds: count.nullable(),
  kg: weight.nullable(),
  reps: count.nullable(),
  seconds: count.nullable(),
  loggedAt: time,
})

const sessionLine = line.extend({
  skipped: z.boolean(),
  swappedFrom: exerciseId.nullable(),
  carriesOnFrom: id.nullish(),
  logged: z.array(loggedSet).max(200),
})

export const workoutInput: z.ZodType<Workout> = z.object({
  id,
  name,
  position: count,
  fromPlan: z.string().max(100).nullable(),
  updatedAt: time,
  deletedAt: time.nullable(),
  exercises: z.array(line).max(200),
})

export const sessionInput: z.ZodType<Session> = z.object({
  id,
  workoutId: id.nullable(),
  name,
  plannedFor: z.iso.date().nullable(),
  startedAt: time,
  finishedAt: time.nullable(),
  updatedAt: time,
  deletedAt: time.nullable(),
  exercises: z.array(sessionLine).max(200),
})

export const settingsInput: z.ZodType<Settings> = z.object({
  restStartsItself: z.boolean(),
  restSound: z.boolean(),
  updatedAt: time,
})
