import { hasSetsLeft, loggedSets, plannedSets } from '@workout/rules'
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
  onOneMore: (sessionExerciseId: string) => void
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
            detail={whatYouDid(exercise)}
            right={exercise.id === current?.id ? 'Now' : howFar(exercise)}
            onClick={() => (canDo(exercise) ? onJump(exercise.id) : onOneMore(exercise.id))}
          />
        ))}
      </ul>
      <Button onClick={onAdd}>Add exercises</Button>
    </Sheet>
  )
}

function canDo(exercise: SessionExercise): boolean {
  return exercise.logged.length < exercise.sets
}

function whatYouDid(exercise: SessionExercise): string {
  const { exerciseId, logged } = exercise
  return logged.length > 0 ? setsInWords(getExercise(exerciseId), logged) : setsAndReps(exercise)
}

function howFar(exercise: SessionExercise): string {
  const { skipped, logged, sets } = exercise
  if (skipped) return 'Skipped'
  if (!hasSetsLeft(exercise)) return 'Done'
  return logged.length > 0 ? `${logged.length} of ${sets}` : ''
}
