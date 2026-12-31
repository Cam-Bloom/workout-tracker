import { goingUp, loggedSets, sessionMinutes } from '@workout/rules'
import { getExercise, type Session, type Workout } from '@workout/shared'
import { data, redirect } from 'react-router'
import { MainLink } from '../parts/buttons'
import { Screen } from '../parts/Screen'
import { readItsWorkout, readSession } from '../phone/storage'
import { useFinishedSession } from '../session/useSession'
import { WhatYouDid } from '../session/WhatYouDid'
import { count, weightInWords } from '../words'
import type { Route } from './+types/session.$sessionId_.done'

export const meta = () => [{ title: 'That’s it' }]

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const session = await readSession(params.sessionId)
  if (!session || session.deletedAt !== null) throw data(null, { status: 404 })
  if (session.finishedAt === null) throw redirect(`/session/${session.id}`)
  // You skipped everything, so there's nothing to show.
  if (loggedSets(session).length === 0) throw redirect('/')
  return { session, workout: await readItsWorkout(session) }
}

export default function Done({ loaderData }: Route.ComponentProps) {
  const { session, change, problem } = useFinishedSession(loaderData.session)
  return (
    <Screen problem={problem} action={<MainLink to="/">Done</MainLink>}>
      <h1 className="big-number text-hero">That’s it</h1>
      <p className="mt-4 text-heading">
        {count(loggedSets(session).length, 'set')} in {count(sessionMinutes(session), 'minute')}
      </p>
      <GoingUp session={session} workout={loaderData.workout} />
      <WhatYouDid session={session} change={change} problem={problem} />
    </Screen>
  )
}

function GoingUp({ session, workout }: { session: Session; workout: Workout | undefined }) {
  const heavier = goingUp(session, workout)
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
