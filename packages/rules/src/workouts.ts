import type { Session, Workout, WorkoutExercise } from '@workout/shared'
import { finishedSessions } from './history.ts'
import type { Moment } from './session.ts'
import { usualSets, type SetPlan } from './swap.ts'

/** An empty workout, to go after the ones you have. */
export function newWorkout(workouts: Workout[], { now, newId }: Moment): Workout {
  return {
    id: newId(),
    name: '',
    position: positionAfter(workouts),
    fromPlan: null,
    updatedAt: now,
    deletedAt: null,
    exercises: [],
  }
}

export function positionAfter(workouts: Workout[]): number {
  return Math.max(-1, ...workouts.map((workout) => workout.position)) + 1
}

/**
 * Puts what you changed on top of the newest copy, and leaves the rest of it alone.
 * It might have changed on another phone since you opened it.
 */
export function saveEdits(
  latest: Workout,
  opened: Workout,
  { name, exercises }: Pick<Workout, 'name' | 'exercises'>,
  now: string,
): Workout {
  return {
    ...latest,
    name: name === opened.name ? latest.name : name,
    exercises: exercises === opened.exercises ? latest.exercises : exercises,
    updatedAt: now,
  }
}

/** A line for a workout, for each exercise you picked. */
export function newLines(exerciseIds: string[], sessions: Session[], { newId }: Moment): WorkoutExercise[] {
  return exerciseIds.map((exerciseId) => ({ id: newId(), exerciseId, ...startingSets(exerciseId, sessions) }))
}

/** The sets, reps and rest you had last time. If it's new to you, or was only a swap, it's something sensible. */
function startingSets(exerciseId: string, sessions: Session[]): SetPlan {
  const last = finishedSessions(sessions)
    .flatMap((session) => session.exercises)
    .find((line) => line.exerciseId === exerciseId && line.logged.length > 0 && line.swappedFrom === null)
  if (!last) return usualSets(exerciseId)

  const { sets, min, max, restSeconds } = last
  return { sets, min, max, restSeconds }
}

type Range = Pick<WorkoutExercise, 'min' | 'max'>

/** The fewest can't be more than the most, so changing one can push the other. */
export function changeRange(range: Range, changed: { min: number } | { max: number }): Range {
  if ('min' in changed) return { min: changed.min, max: Math.max(range.max, changed.min) }
  return { min: Math.min(range.min, changed.max), max: changed.max }
}

/** Moves one line to another place, and shuffles the rest along. A place that isn't there changes nothing. */
export function moveLine(lines: WorkoutExercise[], from: number, to: number): WorkoutExercise[] {
  const line = lines[from]
  if (!line || to < 0 || to >= lines.length) return lines
  return lines.toSpliced(from, 1).toSpliced(to, 0, line)
}
