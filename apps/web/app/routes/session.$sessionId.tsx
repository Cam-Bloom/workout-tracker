import {
  amountOf,
  currentExercise,
  doNow,
  finishSession,
  fixSet,
  isOver,
  lastLogged,
  logSet,
  nextPlace,
  nextSet,
  removeSet,
  restEnds,
  skipExercise,
  type Moment,
  type NextSet,
  type SetNumbers,
} from '@workout/rules'
import { getExercise, type Session } from '@workout/shared'
import { useState } from 'react'
import { data, Navigate, redirect } from 'react-router'
import { MainButton, TextButton } from '../parts/buttons'
import { Screen } from '../parts/Screen'
import { readSession, readSessions } from '../phone/storage'
import { DoSet } from '../session/DoSet'
import { FixLastSet, type FixableSet } from '../session/LastSet'
import { SeeAll } from '../session/SeeAll'
import { SkipSheet } from '../session/SkipSheet'
import { useSession } from '../session/useSession'
import type { Route } from './+types/session.$sessionId'

export const meta = ({ loaderData }: Route.MetaArgs) => [{ title: loaderData?.session.name }]

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const [session, sessions] = await Promise.all([readSession(params.sessionId), readSessions()])
  if (!session) throw data(null, { status: 404 })
  if (isOver(session)) throw redirect(`/session/${session.id}/done`)
  return { session, sessions }
}

// The key means going from one workout to another starts fresh, or it'd keep showing the first one.
export default function SessionPage({ loaderData }: Route.ComponentProps) {
  return <Doing key={loaderData.session.id} {...loaderData} />
}

function Doing({ session: saved, sessions }: Route.ComponentProps['loaderData']) {
  const { session, change, problem } = useSession(saved)
  const [changed, setChanged] = useState<{ set: string; numbers: SetNumbers }>()
  const [open, setOpen] = useState<'see all' | 'skip'>()
  const next = nextSet(session, sessions)
  const last = fixable(lastLogged(session))

  function fixable(logged: ReturnType<typeof lastLogged>): FixableSet | undefined {
    if (!logged) return undefined
    const { exercise, set } = logged
    return {
      exercise,
      set,
      onFix: (amount) => change((latest, { now }) => fixSet(latest, set.id, { kg: set.kg, amount }, now)),
      onUndo: () => {
        // You'll probably want the same numbers, with one of them changed.
        setChanged({ set: setKey(exercise.id, set.position), numbers: { kg: set.kg, amount: amountOf(set) } })
        void change((latest, { now }) => doNow(removeSet(latest, set.id, now), exercise.id, now))
      },
    }
  }

  // `replace` takes this screen out of the way, so going back from the next one doesn't bring you here.
  if (isOver(session)) return <Navigate to={`/session/${session.id}/done`} replace />

  /** Closes what's open first, so if it doesn't save you can see the message. */
  function closeAndChange(make: Parameters<typeof change>[0]) {
    setOpen(undefined)
    void change(make)
  }

  const finish = () => closeAndChange((latest, { now }) => finishSession(latest, now))
  const seeAll = (
    <SeeAll
      open={open === 'see all'}
      session={session}
      current={next?.exercise}
      onJump={(id) => closeAndChange((latest, { now }) => doNow(latest, id, now))}
      onFinish={finish}
      onClose={() => setOpen(undefined)}
    />
  )

  if (!next) {
    return (
      <Screen
        top={<TextButton onClick={() => setOpen('see all')}>See all</TextButton>}
        problem={problem}
        action={<MainButton onClick={finish}>Finish</MainButton>}
      >
        <h1 className="flex-1 font-display text-hero-long font-extrabold">That’s every set</h1>
        {last && <FixLastSet {...last} />}
        {seeAll}
      </Screen>
    )
  }

  // Your changes are for one set, so they go once it's logged.
  const set = setKey(next.exercise.id, next.place)
  const numbers = changed?.set === set ? changed.numbers : next.start

  return (
    <>
      <DoSet
        key={set}
        top={
          <>
            <TextButton onClick={() => setOpen('see all')}>
              {session.exercises.indexOf(next.exercise) + 1} of {session.exercises.length}, see all
            </TextButton>
            <TextButton onClick={() => setOpen('skip')}>Skip this</TextButton>
          </>
        }
        next={next}
        numbers={numbers}
        last={last}
        restEndsAt={restEnds(session)}
        onChange={(numbers) => setChanged({ set, numbers })}
        onLog={() => change((latest, moment) => log(latest, next, numbers, moment))}
        problem={problem}
      />
      {seeAll}
      <SkipSheet
        open={open === 'skip'}
        name={getExercise(next.exercise.exerciseId).name}
        onSkip={() => closeAndChange((latest, { now }) => skipExercise(latest, next.exercise.id, now))}
        onClose={() => setOpen(undefined)}
      />
    </>
  )
}

const setKey = (exerciseId: string, place: number) => `${exerciseId} ${place}`

/** If that set's already logged, in another tab, this changes nothing and the screen catches up. */
function log(session: Session, { exercise, place, aim }: NextSet, done: SetNumbers, moment: Moment): Session {
  const current = currentExercise(session)
  if (current?.id !== exercise.id || nextPlace(current) !== place) return session
  return logSet(session, exercise.id, { target: aim, done }, moment)
}
