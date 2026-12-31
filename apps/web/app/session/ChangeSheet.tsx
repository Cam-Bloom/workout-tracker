import { notForSwapping, plannedLine, swapsFor } from '@workout/rules'
import { getExercise, type Session, type SessionExercise, type Workout } from '@workout/shared'
import { useState } from 'react'
import { PickExercise } from '../exercises/PickExercise'
import { Button } from '../parts/buttons'
import { Row } from '../parts/Row'
import { Sheet } from '../parts/Sheet'
import { SwitchRow } from '../parts/SwitchRow'
import { kitInWords } from '../words'

type ChangeSheetProps = {
  open: boolean
  session: Session
  exercise: SessionExercise
  /** The saved workout it came from, if you've still got it. */
  workout: Workout | undefined
  onSwap: (exerciseId: string, everyTime: boolean) => void
  onSkip: () => void
  onClose: () => void
}

/** For when someone's on your bench, or something hurts. */
export function ChangeSheet({ open, session, exercise, workout, onSwap, onSkip, onClose }: ChangeSheetProps) {
  const { name } = getExercise(exercise.exerciseId)
  const [everyTime, setEveryTime] = useState(false)
  const [picking, setPicking] = useState(false)

  const changing = everyTime ? workout : undefined
  const swaps = swapsFor(session, exercise, changing)

  function startAgain() {
    setEveryTime(false)
    setPicking(false)
  }
  function swap(exerciseId: string) {
    startAgain()
    onSwap(exerciseId, everyTime)
  }
  function skip() {
    startAgain()
    onSkip()
  }
  function close() {
    startAgain()
    onClose()
  }

  return (
    <>
      <Sheet open={open && !picking} onClose={close} title={name} action={<Button onClick={skip}>Skip it today</Button>}>
        {workout && plannedLine(workout, exercise) && (
          <SwitchRow label="Swap it every time, not just today" on={everyTime} onChange={setEveryTime} />
        )}
        {swaps.length > 0 && (
          <ul className="border-t-2 border-ink">
            {swaps.map(({ id, ...other }) => (
              <Row key={id} title={other.name} detail={kitInWords(other)} onClick={() => swap(id)} />
            ))}
          </ul>
        )}
        <Button onClick={() => setPicking(true)}>Something else</Button>
      </Sheet>
      <PickExercise
        open={open && picking}
        title={`Instead of ${name}`}
        taken={notForSwapping(session, exercise, changing)}
        onPick={([id]) => id && swap(id)}
        onClose={close}
      />
    </>
  )
}
