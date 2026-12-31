import { goingUp, loggedSets, sessionMinutes } from '@workout/rules'
import { getExercise, type Session } from '@workout/shared'
import { data, redirect } from 'react-router'
import { MainLink } from '../parts/buttons'
import { Row } from '../parts/Row'
import { Screen } from '../parts/Screen'
import { readSession } from '../phone/storage'
import { count, setsInWords, weightInWords } from '../words'
import type { Route } from './+types/session.$sessionId_.done'

export const meta = () => [{ title: 'That’s it' }]

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const session = await readSession(params.sessionId)
  if (!session || session.deletedAt !== null) throw data(null, { status: 404 })
  if (session.finishedAt === null) throw redirect(`/session/${session.id}`)
  // You skipped everything, so there's nothing to show.
  if (loggedSets(session).length === 0) throw redirect('/')
  return { session }
}

export default function Done({ loaderData: { session } }: Route.ComponentProps) {
  const done = session.exercises.filter((line) => line.logged.length > 0)

  return (
    <Screen action={<MainLink to="/">Done</MainLink>}>
      <h1 className="big-number text-hero">That’s it</h1>
      <p className="mt-4 text-heading">
        {count(loggedSets(session).length, 'set')} in {count(sessionMinutes(session), 'minute')}
      </p>
      <GoingUp session={session} />
      <ul className="mt-6 border-t-3">
        {done.map((line) => {
          const exercise = getExercise(line.exerciseId)
          return <Row key={line.id} title={exercise.name} detail={setsInWords(exercise, line.logged)} />
        })}
      </ul>
    </Screen>
  )
}

function GoingUp({ session }: { session: Session }) {
  const heavier = goingUp(session)
  if (heavier.length === 0) return null

  return (
    <section className="mt-6">
      <h2 className="text-heading font-bold">Next time{session.workoutId !== null && ` you do ${session.name}`}</h2>
      <ul className="mt-2">
        {heavier.map(({ exerciseId, kg }) => {
          const exercise = getExercise(exerciseId)
          return (
            <li key={exerciseId}>
              {exercise.name} goes up to {weightInWords(exercise, kg)}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
