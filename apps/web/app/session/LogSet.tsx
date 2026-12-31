import type { NextSet, SetNumbers } from '@workout/rules'
import { getExercise } from '@workout/shared'
import type { ReactNode } from 'react'
import { MainButton } from '../parts/buttons'
import { NumberControl } from '../parts/NumberControl'
import { Screen } from '../parts/Screen'
import { amountLabel, lastTimeInWords, targetInWords, weightLabel } from '../words'
import { LastSet, type FixableSet } from './LastSet'
import type { Typing } from './SetPads'

export type SetScreenProps = {
  top: ReactNode
  next: NextSet
  numbers: SetNumbers
  typing: Typing
  onType: (typing: Typing) => void
  onChange: (changed: Partial<SetNumbers>) => void
  onLog: () => void
  problem: string | undefined
}

type LogSetProps = SetScreenProps & { last: FixableSet | undefined; rested: boolean }

/** One set of one exercise. If you did what it says, you only tap once. */
export function LogSet({ last, rested, ...props }: LogSetProps) {
  const { top, next, numbers, typing, onType, onChange, onLog, problem } = props
  const { exercise: line, place, target, lastTime } = next
  const exercise = getExercise(line.exerciseId)
  const needsWeight = exercise.load === 'weight' && numbers.kg === null
  const step = exercise.measure === 'seconds' ? 5 : 1

  return (
    <Screen
      top={top}
      problem={problem}
      action={
        // A new button each time the pad opens or closes, so a double tap on Done can't press it. See useOneTap.
        <MainButton key={typing} onClick={needsWeight ? () => onType('weight') : onLog}>
          {needsWeight ? 'Pick a weight' : `Log set ${place + 1}`}
        </MainButton>
      }
    >
      <h1 className="font-display text-title font-extrabold">{exercise.name}</h1>
      <p className="mt-1 font-bold">
        {rested && 'Rest’s over. '}Set {place + 1} of {line.sets}
      </p>
      <p>{targetInWords(exercise, line, target)}</p>
      <p className="text-dim">{lastTimeInWords(exercise, lastTime, target.kg)}</p>

      <div className="mt-2 flex flex-1 flex-col divide-y-3 border-t-3">
        {exercise.load === 'weight' || exercise.load === 'added' ? (
          <NumberControl
            label={weightLabel(exercise)}
            value={numbers.kg}
            step={exercise.stepKg ?? 1}
            min={0}
            onChange={(kg) => onChange({ kg })}
            onType={() => onType('weight')}
          />
        ) : (
          <p className="flex flex-1 items-center font-display text-title font-extrabold">
            {exercise.load === 'band' ? 'Band' : 'Bodyweight'}
          </p>
        )}
        <NumberControl
          label={amountLabel(exercise)}
          value={numbers.amount}
          step={step}
          min={step}
          onChange={(amount) => onChange({ amount })}
          onType={() => onType('amount')}
        />
      </div>
      {last && <LastSet {...last} />}
    </Screen>
  )
}
