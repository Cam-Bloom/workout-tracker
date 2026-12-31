import { changeRange } from '@workout/rules'
import { getExercise, type WorkoutExercise } from '@workout/shared'
import { Button } from '../parts/buttons'
import { Sheet } from '../parts/Sheet'
import { Stepper } from '../parts/Stepper'
import { amountLabel, clock } from '../words'

type LineSheetProps = {
  line: WorkoutExercise
  onChange: (line: WorkoutExercise) => void
  onRemove: () => void
  onClose: () => void
}

/** How many sets and reps of an exercise to do, and how long to rest. */
export function LineSheet({ line, onChange, onRemove, onClose }: LineSheetProps) {
  const exercise = getExercise(line.exerciseId)
  const amount = amountLabel(exercise)
  const step = exercise.measure === 'seconds' ? 5 : 1
  const range = { step, min: step, max: 300 }

  return (
    <Sheet open onClose={onClose} title={exercise.name} action={<Button onClick={onRemove}>Take it out</Button>}>
      <Stepper label="Sets" value={line.sets} step={1} min={1} max={10} onChange={(sets) => onChange({ ...line, sets })} />
      <Stepper
        label={`Fewest ${amount}`}
        value={line.min}
        {...range}
        onChange={(min) => onChange({ ...line, ...changeRange(line, { min }) })}
      />
      <Stepper
        label={`Most ${amount}`}
        value={line.max}
        {...range}
        onChange={(max) => onChange({ ...line, ...changeRange(line, { max }) })}
      />
      <Stepper
        label="Rest"
        value={line.restSeconds}
        step={15}
        min={0}
        max={600}
        words={clock(line.restSeconds)}
        onChange={(restSeconds) => onChange({ ...line, restSeconds })}
      />
      <p className="mt-2 text-dim">{whatHappens(line)}</p>
    </Sheet>
  )
}

/** Only some exercises get heavier by themselves, so this doesn't promise it for the others. */
function whatHappens({ exerciseId, max }: WorkoutExercise): string {
  const { load, group, measure } = getExercise(exerciseId)
  const getsHeavier = (load === 'weight' || load === 'added') && group !== 'fast' && group !== 'core'
  if (getsHeavier) return `When every set gets to ${max}, the weight goes up.`
  return `It goes up to ${max} ${measure}, then stays there.`
}
