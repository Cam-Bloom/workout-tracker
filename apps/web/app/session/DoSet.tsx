import type { NextSet, SetNumbers } from '@workout/rules'
import { getExercise } from '@workout/shared'
import { useState, type ReactNode } from 'react'
import { TextButton } from '../parts/buttons'
import type { FixableSet } from './LastSet'
import { LogSet } from './LogSet'
import { Resting } from './Resting'
import { SetPads, type Typing } from './SetPads'
import { SkipSheet } from './SkipSheet'
import { useSecondsLeft } from './useSecondsLeft'

type DoSetProps = {
  top: ReactNode
  next: NextSet
  numbers: SetNumbers
  /** The set you did before this one, if there is one. */
  last: FixableSet | undefined
  restEndsAt: number | undefined
  onChange: (numbers: SetNumbers) => void
  onLog: () => void
  onSkip: () => void
  problem: string | undefined
}

/**
 * The set to do now: resting first, then logging it. Give it a key for each set, so the next one starts fresh.
 * The pads and the skip sheet are here, not in those screens, so they stay open if your rest ends while you're using one.
 */
export function DoSet({ top, next, numbers, last, restEndsAt, onChange, onSkip, ...props }: DoSetProps) {
  const exercise = getExercise(next.exercise.exerciseId)
  // Never more than the whole rest, in case your phone's clock has gone back since you logged it.
  const secondsLeft = Math.min(useSecondsLeft(restEndsAt), last?.exercise.restSeconds ?? 0)
  const [movedOn, setMovedOn] = useState(false)
  const resting = secondsLeft > 0 && !movedOn

  const [opened, setOpened] = useState<Typing>()
  // The first time you do an exercise it asks for a weight by itself, once you're not resting.
  const needsWeight = exercise.load === 'weight' && numbers.kg === null
  const typing = opened === undefined && needsWeight && !resting ? 'weight' : opened

  const [skipping, setSkipping] = useState(false)

  function change(changed: Partial<SetNumbers>) {
    onChange({ ...numbers, ...changed })
    setOpened(null)
  }

  const shared = {
    ...props,
    top: (
      <>
        {top}
        <TextButton onClick={() => setSkipping(true)}>Skip this</TextButton>
      </>
    ),
    next,
    numbers,
    typing,
    onType: setOpened,
    onChange: change,
  }

  const rested = last !== undefined && secondsLeft === 0

  return (
    <>
      {/* Screen readers only read this out if the words change while it's already on the page, so it can't be in LogSet. */}
      <p role="status" className="sr-only">
        {rested && 'Rest’s over'}
      </p>
      {resting && last ? (
        <Resting {...shared} last={last} secondsLeft={secondsLeft} onMoveOn={() => setMovedOn(true)} />
      ) : (
        <LogSet {...shared} last={last} rested={rested} />
      )}
      <SetPads
        exercise={exercise}
        numbers={numbers}
        typing={typing}
        onChange={change}
        onClose={() => setOpened(null)}
      />
      <SkipSheet
        open={skipping}
        name={exercise.name}
        onSkip={() => {
          setSkipping(false)
          onSkip()
        }}
        onClose={() => setSkipping(false)}
      />
    </>
  )
}
