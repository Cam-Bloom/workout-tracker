import { amountOf, type SetNumbers } from '@workout/rules'
import { getExercise, type LoggedSet, type SessionExercise } from '@workout/shared'
import { useState } from 'react'
import { Button, TextButton } from '../parts/buttons'
import { NumberPad } from '../parts/NumberPad'
import { Sheet } from '../parts/Sheet'
import { amountLabel, count, weightInWords, weightLabel } from '../words'

type FixSetsProps = {
  line: SessionExercise
  /** The last set in a workout can't be removed. You'd delete the workout instead. */
  canRemove: boolean
  problem: string | undefined
  /** Only has the number that changed. The other one might still be saving. */
  onFix: (setId: string, changed: Partial<SetNumbers>) => void
  onRemove: (setId: string) => void
  onClose: () => void
}

/** Every set of one exercise, with its numbers to tap and change. */
export function FixSets({ line, canRemove, problem, onFix, onRemove, onClose }: FixSetsProps) {
  const exercise = getExercise(line.exerciseId)
  const hasWeight = exercise.load === 'weight' || exercise.load === 'added'
  const sets = [...line.logged].sort((a, b) => a.position - b.position)

  const [typing, setTyping] = useState<{ set: LoggedSet; what: 'weight' | 'amount' }>()
  const [removing, setRemoving] = useState<string>()

  function finishTyping(typed: number) {
    if (!typing) return
    const { set, what } = typing
    onFix(set.id, what === 'weight' ? { kg: typed } : { amount: typed })
    setTyping(undefined)
  }

  return (
    <Sheet open onClose={onClose} title={exercise.name}>
      {sets.map((set) =>
        canRemove && set.id === removing ? (
          <div key={set.id} className="flex flex-wrap items-center gap-2">
            <span className="flex-1 font-bold">Remove set {set.position + 1}?</span>
            <TextButton onClick={() => setRemoving(undefined)}>Keep it</TextButton>
            <TextButton onClick={() => onRemove(set.id)}>Remove</TextButton>
          </div>
        ) : (
          <div key={set.id} role="group" aria-label={`Set ${set.position + 1}`} className="flex flex-wrap items-center gap-2">
            <span className="shrink-0 font-bold">Set {set.position + 1}</span>
            {hasWeight && (
              <Button onClick={() => setTyping({ set, what: 'weight' })}>{weightInWords(exercise, set.kg)}</Button>
            )}
            <Button onClick={() => setTyping({ set, what: 'amount' })}>
              {count(amountOf(set), exercise.measure === 'seconds' ? 'second' : 'rep')}
            </Button>
            {canRemove && <TextButton onClick={() => setRemoving(set.id)}>Remove</TextButton>}
          </div>
        ),
      )}
      <p role="alert" className="font-bold text-error">
        {problem}
      </p>
      <NumberPad
        open={typing !== undefined}
        title={`${exercise.name}, ${typing?.what === 'weight' ? weightLabel(exercise) : amountLabel(exercise)}`}
        value={typing ? (typing.what === 'weight' ? typing.set.kg : amountOf(typing.set)) : null}
        min={typing?.what === 'weight' ? 0 : 1}
        decimals={typing?.what === 'weight'}
        onDone={finishTyping}
        onClose={() => setTyping(undefined)}
      />
    </Sheet>
  )
}
