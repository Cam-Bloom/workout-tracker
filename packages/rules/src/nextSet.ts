import type { Session, SessionExercise } from '@workout/shared'
import { lastTimeFor, targetFor } from './history.ts'
import type { LastTime, Target } from './nextTarget.ts'
import { currentExercise, nextPlace, type ExtraSet, type SetNumbers } from './session.ts'

export type NextSet = {
  exercise: SessionExercise
  /** 0 for the first set. */
  place: number
  /** How many there are to do, with an extra one if that's what this is. */
  outOf: number
  lastTime: LastTime
  /** What to aim for in the whole exercise. */
  target: Target
  /** What to aim for in this set. */
  aim: SetNumbers
  /** What the screen starts on, so if you did what it says you only tap once. */
  start: SetNumbers
}

/** The set to do now. There isn't one when the workout's done. */
export function nextSet(session: Session, sessions: Session[], extra?: ExtraSet): NextSet | undefined {
  const exercise = currentExercise(session, extra)
  if (!exercise) return undefined

  const place = nextPlace(session, exercise)
  const target = targetFor(exercise, sessions)
  const aim = { kg: target.kg, amount: target.amounts[place] ?? exercise.min }
  // If you changed the weight for the last set, you'll want the same again.
  const previous = exercise.logged.at(-1)
  const start = previous ? { ...aim, kg: previous.kg } : aim
  const outOf = Math.max(exercise.sets, place + 1)
  return { exercise, place, outOf, lastTime: lastTimeFor(exercise.exerciseId, sessions), target, aim, start }
}
