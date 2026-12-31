import { targetFor, workoutMinutes } from '@workout/rules'
import { getExercise } from '@workout/shared'
import { data } from 'react-router'
import { MainButton, TextLink } from '../parts/buttons'
import { Row } from '../parts/Row'
import { Screen } from '../parts/Screen'
import { readSessions, readWorkout } from '../phone/storage'
import { useStart } from '../session/useStart'
import { setsAndReps, weightInWords } from '../words'
import type { Route } from './+types/workouts.$workoutId'

export const meta = ({ loaderData }: Route.MetaArgs) => [{ title: loaderData?.workout.name }]

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const [workout, sessions] = await Promise.all([readWorkout(params.workoutId), readSessions()])
  if (!workout || workout.deletedAt !== null) throw data(null, { status: 404 })
  return { workout, sessions }
}

export default function WorkoutPage({ loaderData: { workout, sessions } }: Route.ComponentProps) {
  const { start, problem } = useStart()

  return (
    <Screen
      top={
        <>
          <TextLink to="/">Back</TextLink>
          <TextLink to={`/workouts/${workout.id}/edit`}>Edit</TextLink>
        </>
      }
      problem={problem}
      action={<MainButton onClick={() => start(workout)}>Start</MainButton>}
    >
      <h1 className="font-display text-title font-extrabold">{workout.name}</h1>
      <p className="text-dim">About {workoutMinutes(workout.exercises)} minutes</p>
      <ul className="mt-4 border-t-3">
        {workout.exercises.map((line) => {
          const exercise = getExercise(line.exerciseId)
          const { kg } = targetFor(line, sessions)
          return (
            <Row
              key={line.id}
              title={exercise.name}
              detail={setsAndReps(line)}
              right={weightInWords(exercise, kg)}
            />
          )
        })}
      </ul>
    </Screen>
  )
}
