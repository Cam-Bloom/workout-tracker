import { amountOf } from '@workout/rules'
import { getExercise, type LoggedSet, type SessionExercise } from '@workout/shared'
import { TextButton, useOneTap } from '../parts/buttons'
import { setInWords } from '../words'

export type FixableSet = {
  exercise: SessionExercise
  set: LoggedSet
  onFix: (amount: number) => void
  onUndo: () => void
}

/** What you just logged, and a way to take it back. */
export function LastSet({ exercise: line, set, onUndo }: FixableSet) {
  const exercise = getExercise(line.exerciseId)
  // Undo stays in the same place for the set before, so a double tap would take back both.
  const undo = useOneTap(set.id, onUndo)

  return (
    <div className="flex items-center justify-between gap-4 *:last:justify-end">
      <p>
        <span className="block text-small">
          {exercise.name}, set {set.position + 1}
        </span>
        <b>{setInWords(exercise, { kg: set.kg, amount: amountOf(set) })}</b>
      </p>
      <TextButton onClick={undo}>Undo</TextButton>
    </div>
  )
}

/** The same, with the numbers around your target to tap if you got more or fewer. */
export function FixLastSet(last: FixableSet) {
  const { set, onFix } = last
  const did = amountOf(set)
  const step = set.seconds === null ? 1 : 5
  // They're around the target, not what you did, so they don't move when you tap one.
  const target = set.targetReps ?? set.targetSeconds ?? did
  const choices = [-3, -2, -1, 0, 1].map((steps) => target + steps * step).filter((amount) => amount > 0)

  return (
    <div>
      <LastSet {...last} />
      <div role="group" aria-label={set.seconds === null ? 'Reps you got' : 'Seconds you got'} className="mt-2 flex gap-2">
        {choices.map((amount) => (
          <button
            key={amount}
            type="button"
            aria-pressed={amount === did}
            onClick={() => onFix(amount)}
            className="min-h-14 flex-1 rounded-key border-2 border-ink text-heading font-bold aria-pressed:bg-ink aria-pressed:text-ground"
          >
            {amount}
          </button>
        ))}
      </div>
    </div>
  )
}
