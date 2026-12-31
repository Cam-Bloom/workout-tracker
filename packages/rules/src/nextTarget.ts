import type { Exercise } from '@workout/shared'

/** The parts of an exercise that change how it goes up. */
export type ExerciseRules = Pick<Exercise, 'group' | 'load' | 'measure' | 'stepKg'>

/** Reps, or seconds if that's how the exercise is measured. */
type Amount = number

export type Range = { sets: number; min: Amount; max: Amount }
export type DoneSet = { kg: number | null; amount: Amount }

/** Last time's sets in order. A set you skipped is null, so the ones after it keep their place. */
export type LastTime = (DoneSet | null)[]

/** One amount for each set. No weight means ask for one, or that the exercise doesn't have one. */
export type Target = { kg: number | null; amounts: Amount[] }

/**
 * What to aim for, from the sets you did last time.
 * Reps go up first, then weight. The table it follows is in docs/mvp.md.
 */
export function nextTarget(exercise: ExerciseRules, range: Range, lastTime: LastTime): Target {
  const doneSets = lastTime.filter((set) => set !== null)
  if (doneSets.length === 0) {
    return { kg: exercise.load === 'added' ? 0 : null, amounts: lowestForEverySet(range) }
  }

  const kg = heaviest(doneSets)
  if (kg !== null && goesUpInWeight(exercise) && hitEverySet(kg, range, lastTime)) {
    return { kg: addKg(kg, exercise.stepKg ?? 0), amounts: lowestForEverySet(range) }
  }
  const step = exercise.measure === 'seconds' ? 5 : 1
  return { kg, amounts: addToLowestSet(amountsAtWeight(kg, range, lastTime), range.max, step) }
}

function lowestForEverySet(range: Range): Amount[] {
  return Array.from({ length: range.sets }, () => range.min)
}

function heaviest(sets: DoneSet[]): number | null {
  const weights = sets.map((set) => set.kg).filter((kg) => kg !== null)
  return weights.length > 0 ? Math.max(...weights) : null
}

/** Looks at every set you did, even if there are fewer today, so taking one out can't hide a bad one. */
function hitEverySet(kg: number, range: Range, lastTime: LastTime): boolean {
  const didEnough = lastTime.length >= range.sets
  return didEnough && lastTime.every((set) => set?.kg === kg && set.amount >= range.max)
}

/** What you got in each set. Lighter sets, and ones you skipped, count as the lowest. */
function amountsAtWeight(kg: number | null, range: Range, lastTime: LastTime): Amount[] {
  return lowestForEverySet(range).map((lowest, index) => {
    const set = lastTime[index]
    if (!set || set.kg !== kg) return lowest
    return Math.min(set.amount, range.max)
  })
}

// Fast and core exercises are about speed and control, so you choose when they get heavier.
function goesUpInWeight(exercise: ExerciseRules): boolean {
  return exercise.stepKg !== null && exercise.group !== 'fast' && exercise.group !== 'core'
}

function addToLowestSet(amounts: Amount[], max: Amount, step: number): Amount[] {
  const lowest = amounts.indexOf(Math.min(...amounts))
  return amounts.map((amount, index) => (index === lowest ? Math.min(amount + step, max) : amount))
}

/** Adding decimals like 0.1 and 0.2 gives 0.30000000000000004, so this rounds to two places. */
function addKg(kg: number, step: number): number {
  return Math.round((kg + step) * 100) / 100
}
