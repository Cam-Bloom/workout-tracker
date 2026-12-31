import {
  currentExercise,
  finishSession,
  isOver,
  logSet,
  nextPlace,
  nextSet,
  type Moment,
  type NextSet,
  type SetNumbers,
} from '@workout/rules'
import type { Session } from '@workout/shared'
import { useState } from 'react'
import { data, Navigate, redirect } from 'react-router'
import { MainButton } from '../parts/buttons'
import { ScreenState } from '../parts/ScreenState'
import { readSession, readSessions } from '../phone/storage'
import { DoSet } from '../session/DoSet'
import { useSession } from '../session/useSession'
import type { Route } from './+types/session.$sessionId'

export const meta = ({ loaderData }: Route.MetaArgs) => [{ title: loaderData?.session.name }]

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const [session, sessions] = await Promise.all([readSession(params.sessionId), readSessions()])
  if (!session) throw data(null, { status: 404 })
  if (isOver(session)) throw redirect('/')
  return { session, sessions }
}

// The key means going from one workout to another starts fresh, or it'd keep showing the first one.
export default function SessionPage({ loaderData }: Route.ComponentProps) {
  return <Doing key={loaderData.session.id} {...loaderData} />
}

function Doing({ session: saved, sessions }: Route.ComponentProps['loaderData']) {
  const { session, change, problem } = useSession(saved)
  const next = nextSet(session, sessions)
  const [changed, setChanged] = useState<{ set: string; numbers: SetNumbers }>()

  if (isOver(session)) return <Navigate to="/" replace />

  if (!next) {
    const finish = () => change((latest, { now }) => finishSession(latest, now))
    return (
      <ScreenState title="That’s every set" action={<MainButton onClick={finish}>Finish</MainButton>}>
        {problem ?? 'It’s all saved on your phone.'}
      </ScreenState>
    )
  }

  // Your changes are for one set, so they go once it's logged.
  const set = `${next.exercise.id} ${next.place}`
  const numbers = changed?.set === set ? changed.numbers : next.start

  return (
    <DoSet
      key={set}
      top={
        <span className="font-bold">
          {session.exercises.indexOf(next.exercise) + 1} of {session.exercises.length}
        </span>
      }
      next={next}
      numbers={numbers}
      onChange={(numbers) => setChanged({ set, numbers })}
      onLog={() => change((latest, moment) => log(latest, next, numbers, moment))}
      problem={problem}
    />
  )
}

/** If that set's already logged, in another tab, this changes nothing and the screen catches up. */
function log(session: Session, { exercise, place, aim }: NextSet, done: SetNumbers, moment: Moment): Session {
  const current = currentExercise(session)
  if (current?.id !== exercise.id || nextPlace(current) !== place) return session
  return logSet(session, exercise.id, { target: aim, done }, moment)
}
