import { swapsFor } from '@workout/rules'
import { getExercise, type Session, type SessionExercise } from '@workout/shared'
import { Button } from '../parts/buttons'
import { Row } from '../parts/Row'
import { Sheet } from '../parts/Sheet'
import { kitInWords } from '../words'

type ChangeSheetProps = {
  open: boolean
  session: Session
  exercise: SessionExercise
  onSwap: (exerciseId: string) => void
  onSkip: () => void
  onClose: () => void
}

/** For when someone's on your bench, or something hurts. */
export function ChangeSheet({ open, session, exercise, onSwap, onSkip, onClose }: ChangeSheetProps) {
  const { name } = getExercise(exercise.exerciseId)
  const swaps = swapsFor(session, exercise)
  const skip = <Button onClick={onSkip}>Skip it today</Button>

  return (
    <Sheet open={open} onClose={onClose} title={name} action={skip}>
      {swaps.length > 0 && (
        <>
          <p>Do one of these instead:</p>
          <ul className="border-t-2 border-ink">
            {swaps.map((swap) => (
              <Row key={swap.id} title={swap.name} detail={kitInWords(swap)} onClick={() => onSwap(swap.id)} />
            ))}
          </ul>
        </>
      )}
    </Sheet>
  )
}
