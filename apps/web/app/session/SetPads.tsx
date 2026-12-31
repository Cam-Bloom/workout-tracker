import type { SetNumbers } from '@workout/rules'
import type { Exercise } from '@workout/shared'
import { NumberPad } from '../parts/NumberPad'
import { amountLabel, weightLabel } from '../words'

/** Which number you're typing. Null means you've closed the pad, and undefined that you haven't opened it. */
export type Typing = 'weight' | 'amount' | null | undefined

type SetPadsProps = {
  exercise: Exercise
  numbers: SetNumbers
  typing: Typing
  onChange: (changed: Partial<SetNumbers>) => void
  onClose: () => void
}

/** The number pads for a set: one for the weight, one for the reps or seconds. */
export function SetPads({ exercise, numbers, typing, onChange, onClose }: SetPadsProps) {
  const firstTime = numbers.kg === null
  return (
    <>
      <NumberPad
        open={typing === 'weight'}
        title={firstTime ? `${exercise.name}: what weight are you using?` : `${exercise.name}, ${weightLabel(exercise)}`}
        value={numbers.kg}
        min={0}
        decimals
        onDone={(kg) => onChange({ kg })}
        onClose={onClose}
      />
      <NumberPad
        open={typing === 'amount'}
        title={`${exercise.name}, ${amountLabel(exercise)}`}
        value={numbers.amount}
        min={1}
        decimals={false}
        onDone={(amount) => onChange({ amount })}
        onClose={onClose}
      />
    </>
  )
}
