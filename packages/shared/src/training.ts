// What gets saved. The names match the tables in docs/data.md.
// Times are ISO strings, like "2027-01-04T18:30:00.000Z", so they sort in order.

/** A workout you can start. */
export type Workout = {
  id: string
  name: string
  position: number
  /** The plan workout it was copied from, like "full-body-2-1". */
  fromPlan: string | null
  updatedAt: string
  deletedAt: string | null
  exercises: WorkoutExercise[]
}

export type WorkoutExercise = {
  id: string
  exerciseId: string
  /** How many sets to do. */
  sets: number
  /** The lowest and highest reps to aim for, or seconds if that's how it's measured. */
  min: number
  max: number
  restSeconds: number
}

/** One time you trained. */
export type Session = {
  id: string
  workoutId: string | null
  name: string
  /** The day it was meant to happen. Empty until the app can plan a week. */
  plannedFor: string | null
  startedAt: string
  /** Empty while you're still training. */
  finishedAt: string | null
  updatedAt: string
  deletedAt: string | null
  exercises: SessionExercise[]
}

/** Copied from the workout when you start, so changing the workout later doesn't change your history. */
export type SessionExercise = WorkoutExercise & {
  skipped: boolean
  swappedFrom: string | null
  /**
   * If you swapped halfway, the `id` of the one you started with. They share the same number of sets, so 1 of the first
   * and 2 of the second makes 3.
   */
  carriesOnFrom?: string | null
  logged: LoggedSet[]
}

export type LoggedSet = {
  id: string
  /** 0 for the first set. */
  position: number
  targetKg: number | null
  targetReps: number | null
  targetSeconds: number | null
  /** Empty if the exercise has no weight. For two dumbbells it's the weight of one. */
  kg: number | null
  reps: number | null
  seconds: number | null
  loggedAt: string
}

/** How you like the app to work. */
export type Settings = {
  /** Off means it goes straight to the next set. */
  restStartsItself: boolean
  /** Beeps when your rest's over. */
  restSound: boolean
  updatedAt: string
}
