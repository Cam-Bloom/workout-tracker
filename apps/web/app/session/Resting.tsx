import { getExercise } from '@workout/shared'
import { MainButton } from '../parts/buttons'
import { Screen } from '../parts/Screen'
import { amountLabel, clock, weightLabel } from '../words'
import { FixLastSet, type FixableSet } from './LastSet'
import type { SetScreenProps } from './LogSet'

type RestingProps = SetScreenProps & {
  last: FixableSet
  secondsLeft: number
  /** For when the next set is a different exercise. */
  onMoveOn: () => void
}

/** The clock, the next set big enough to read from the floor, and a quick way to fix the last one. */
export function Resting({ last, secondsLeft, onMoveOn, ...props }: RestingProps) {
  const { top, next, numbers, typing, onType, onLog, problem } = props
  const exercise = getExercise(next.exercise.exerciseId)
  const hasWeight = exercise.load === 'weight' || exercise.load === 'added'
  const sameExercise = next.exercise.id === last.exercise.id

  return (
    <Screen
      top={top}
      rest={secondsLeft / last.exercise.restSeconds}
      problem={problem}
      action={
        // A new button each time the pad opens or closes, so a double tap on Done can't press it. See useOneTap.
        <MainButton key={typing} onClick={sameExercise ? onLog : onMoveOn}>
          {sameExercise ? `I’ve done set ${next.place + 1}` : 'Next exercise'}
        </MainButton>
      }
    >
      <h1 className="font-display text-title font-extrabold">{exercise.name}</h1>
      <p className="mt-1 font-bold">
        {sameExercise ? 'Rest, then set' : 'Next. Rest, then set'} {next.place + 1} of {next.exercise.sets}
      </p>
      <p role="timer" className="big-number mt-6 text-clock tabular-nums">
        {clock(secondsLeft)}
      </p>

      <div className="mt-6 flex flex-1 items-center gap-8">
        {hasWeight && <NextNumber value={numbers.kg} label={weightLabel(exercise)} onTap={() => onType('weight')} />}
        <NextNumber value={numbers.amount} label={amountLabel(exercise)} onTap={() => onType('amount')} />
      </div>

      <FixLastSet {...last} />
    </Screen>
  )
}

function NextNumber({ value, label, onTap }: { value: number | null; label: string; onTap: () => void }) {
  return (
    <button type="button" onClick={onTap} className="min-h-touch text-left">
      <span className="big-number block text-next">{value ?? '–'}</span>
      <span className="mt-2 block text-heading font-bold">
        {label}
        <span className="sr-only">. Tap to change it</span>
      </span>
    </button>
  )
}
