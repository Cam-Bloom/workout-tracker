import { randomUUID } from 'node:crypto'
import type { LoggedSet, Session, SessionExercise, Settings, Workout, WorkoutExercise } from '@workout/shared'

export const monday = '2027-01-04T18:00:00.000Z'
export const later = '2027-01-04T19:00:00.123Z'

const line = (exerciseId: string): WorkoutExercise => ({ id: randomUUID(), exerciseId, sets: 3, min: 5, max: 8, restSeconds: 180 })

const set = (position: number, changes: Partial<LoggedSet> = {}): LoggedSet => ({
  id: randomUUID(),
  position,
  targetKg: 62.5,
  targetReps: 5,
  targetSeconds: null,
  kg: 62.55,
  reps: 6,
  seconds: null,
  loggedAt: monday,
  ...changes,
})

export const makeWorkout = (changes: Partial<Workout> = {}): Workout => ({
  id: randomUUID(),
  name: 'Legs',
  position: 0,
  fromPlan: null,
  updatedAt: monday,
  deletedAt: null,
  exercises: [line('back-squat'), line('plank')],
  ...changes,
})

export function makeSession(changes: Partial<Session> = {}): Session {
  const squat: SessionExercise = {
    ...line('back-squat'),
    skipped: false,
    swappedFrom: null,
    carriesOnFrom: null,
    logged: [set(0), set(1)],
  }
  const plank: SessionExercise = {
    ...line('plank'),
    skipped: false,
    swappedFrom: 'dead-bug',
    carriesOnFrom: randomUUID(),
    logged: [set(0, { targetKg: null, targetReps: null, targetSeconds: 30, kg: null, reps: null, seconds: 35 })],
  }
  return {
    id: randomUUID(),
    workoutId: randomUUID(),
    name: 'Legs',
    plannedFor: '2027-01-04',
    startedAt: monday,
    finishedAt: null,
    updatedAt: monday,
    deletedAt: null,
    exercises: [squat, plank],
    ...changes,
  }
}

export const makeSettings = (changes: Partial<Settings> = {}): Settings => ({
  restStartsItself: true,
  restSound: false,
  updatedAt: monday,
  ...changes,
})
