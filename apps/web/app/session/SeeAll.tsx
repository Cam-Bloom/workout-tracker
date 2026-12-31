import { loggedSets, plannedSets, setsLeft, sharesSets } from '@workout/rules'
import { getExercise, type Session, type SessionExercise } from '@workout/shared'
import { Button } from '../parts/buttons'
import { Row } from '../parts/Row'
import { Sheet } from '../parts/Sheet'
import { setsAndReps, setsInWords } from '../words'

type SeeAllProps = {
  open: boolean
  session: Session
  /** The one you're on, if there are any sets left. */
  current: SessionExercise | undefined
  onJump: (sessionExerciseId: string) => void
  onOneMore: (exercise: SessionExercise) => void
  onAdd: () => void
  onFinish: () => void
  onClose: () => void
}

/** Every exercise in the workout, and how far you've got. Tap one to do it now. */
export function SeeAll({ open, session, current, onJump, onOneMore, onAdd, onFinish, onClose }: SeeAllProps) {
  const finish = <Button onClick={onFinish}>Finish now</Button>
  return (
    <Sheet open={open} onClose={onClose} title={session.name} action={finish}>
      <p>
        {loggedSets(session).length} of {plannedSets(session)} sets done. Tap one to do it now, or to do another set.
      </p>
      <ul className="border-t-2 border-ink">
        {session.exercises.map((exercise) => (
          <Row
            key={exercise.id}
            title={getExercise(exercise.exerciseId).name}
            detail={whatYouDid(session, exercise)}
            right={exercise.id === current?.id ? 'Now' : howFar(session, exercise)}
            onClick={() => (setsLeft(session, exercise) > 0 ? onJump(exercise.id) : onOneMore(exercise))}
          />
        ))}
      </ul>
      <Button onClick={onAdd}>Add exercises</Button>
    </Sheet>
  )
}

function whatYouDid(session: Session, exercise: SessionExercise): string {
  const { exerciseId, logged } = exercise
  if (logged.length > 0) return setsInWords(getExercise(exerciseId), logged)
  return setsAndReps({ ...exercise, sets: setsLeft(session, exercise) })
}

function howFar(session: Session, exercise: SessionExercise): string {
  const { skipped, sets } = exercise
  const left = setsLeft(session, exercise)
  if (left === 0) return 'Done'
  const swapped = session.exercises.some((other) => !other.skipped && sharesSets(other, exercise))
  if (skipped) return swapped ? 'Swapped' : 'Skipped'
  return left < sets ? `${sets - left} of ${sets}` : ''
}
