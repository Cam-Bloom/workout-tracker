import { getExercise, type Session, type SessionExercise } from '@workout/shared'
import { Button, MainButton, TextButton, TextLink } from '../parts/buttons'
import { Screen } from '../parts/Screen'
import { FixLastSet, type FixableSet } from './LastSet'

type NothingLeftProps = {
  session: Session
  last: FixableSet | undefined
  problem: string | undefined
  onSeeAll: () => void
  onAdd: () => void
  onOneMore: (exercise: SessionExercise) => void
  onFinish: () => void
}

/** There are no sets left to do. Either that's the whole workout, or you're picking exercises as you go. */
export function NothingLeft({ session, last, problem, onSeeAll, onAdd, onOneMore, onFinish }: NothingLeftProps) {
  const asYouGo = session.workoutId === null

  if (session.exercises.length === 0) {
    return (
      <Screen
        top={<TextLink to="/">Cancel</TextLink>}
        problem={problem}
        action={<MainButton onClick={onAdd}>Pick an exercise</MainButton>}
      >
        <h1 className="font-display text-hero-long font-extrabold">What’s first?</h1>
      </Screen>
    )
  }

  return (
    <Screen
      top={<TextButton onClick={onSeeAll}>See all</TextButton>}
      problem={problem}
      action={
        asYouGo ? (
          <MainButton onClick={onAdd}>Pick an exercise</MainButton>
        ) : (
          <MainButton onClick={onFinish}>Finish</MainButton>
        )
      }
    >
      <h1 className="flex-1 font-display text-hero-long font-extrabold">
        {asYouGo ? 'What’s next?' : 'That’s every set'}
      </h1>
      <div className="mb-4 flex flex-col gap-2">
        {last && (
          <Button onClick={() => onOneMore(last.exercise)}>
            One more set of {getExercise(last.exercise.exerciseId).name}
          </Button>
        )}
        {asYouGo ? <Button onClick={onFinish}>Finish</Button> : <Button onClick={onAdd}>Add an exercise</Button>}
      </div>
      {last && <FixLastSet {...last} />}
    </Screen>
  )
}
