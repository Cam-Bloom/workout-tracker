import {
  addExercises,
  amountOf,
  currentExercise,
  doNow,
  finishSession,
  fixSet,
  isOver,
  lastLogged,
  logSet,
  newLines,
  nextPlace,
  nextSet,
  removeSet,
  restEnds,
  skipExercise,
  swapEveryTime,
  swapExercise,
  type ExtraSet,
  type Moment,
  type NextSet,
  type SetNumbers,
} from '@workout/rules'
import type { Session, SessionExercise } from '@workout/shared'
import { useState } from 'react'
import { data, Navigate, redirect } from 'react-router'
import { PickExercise } from '../exercises/PickExercise'
import { useLeaving } from '../exercises/useLeaving'
import { TextButton } from '../parts/buttons'
import { readItsWorkout, readSession, readSessions, readSettings } from '../phone/storage'
import { getReadyToBeep } from '../session/beep'
import { ChangeSheet } from '../session/ChangeSheet'
import { DoSet } from '../session/DoSet'
import type { FixableSet } from '../session/LastSet'
import { NothingLeft } from '../session/NothingLeft'
import { SeeAll } from '../session/SeeAll'
import { useSession } from '../session/useSession'
import type { Route } from './+types/session.$sessionId'

export const meta = ({ loaderData }: Route.MetaArgs) => [{ title: loaderData?.session.name }]

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const [session, sessions, settings] = await Promise.all([
    readSession(params.sessionId),
    readSessions(),
    readSettings(),
  ])
  if (!session) throw data(null, { status: 404 })
  if (isOver(session)) throw redirect(`/session/${session.id}/done`)
  return { session, sessions, settings, workout: await readItsWorkout(session) }
}

// The key means going from one workout to another starts fresh, or it'd keep showing the first one.
export default function SessionPage({ loaderData }: Route.ComponentProps) {
  return <Doing key={loaderData.session.id} {...loaderData} />
}

function Doing({ session: saved, sessions, settings, workout: savedWorkout }: Route.ComponentProps['loaderData']) {
  const { session, change, problem } = useSession(saved)
  // Swapping every time changes this one, and savedWorkout stays as it was when you opened the page.
  const [workout, setWorkout] = useState(savedWorkout)
  const [changed, setChanged] = useState<{ set: string; numbers: SetNumbers }>()
  const [open, setOpen] = useState<'see all' | 'change' | 'add'>()
  const [extra, setExtra] = useState<ExtraSet>()
  const next = nextSet(session, sessions, extra)
  const last = fixable(lastLogged(session))
  useLeaving({ listOpen: open === 'add', closeList: () => setOpen(undefined) })

  function fixable(logged: ReturnType<typeof lastLogged>): FixableSet | undefined {
    if (!logged) return undefined
    const { exercise, set } = logged
    return {
      exercise,
      set,
      onFix: (amount) => change((latest, { now }) => fixSet(latest, set.id, { kg: set.kg, amount }, now)),
      onUndo: () => {
        // You'll probably want the same numbers, with one of them changed.
        setChanged({ set: setKey(exercise, set.position), numbers: { kg: set.kg, amount: amountOf(set) } })
        void change((latest, { now }) => doNow(removeSet(latest, set.id, now), exercise.id, now))
      },
    }
  }

  // `replace` takes this screen out of the way, so going back from the next one doesn't bring you here.
  if (isOver(session)) return <Navigate to={`/session/${session.id}/done`} replace />

  /** Closes what's open first, so if it doesn't save you can see the message. */
  function closeAndChange(...changes: Parameters<typeof change>) {
    setOpen(undefined)
    void change(...changes)
  }

  const finish = () => closeAndChange((latest, { now }) => finishSession(latest, now))
  const jump = (id: string) => {
    setExtra(undefined)
    closeAndChange((latest, { now }) => doNow(latest, id, now))
  }
  const oneMore = ({ id, logged }: SessionExercise) => {
    setOpen(undefined)
    setExtra({ sessionExerciseId: id, after: logged.length })
  }
  const add = (ids: string[]) =>
    closeAndChange((latest, moment) => addExercises(latest, newLines(ids, sessions, moment), moment.now))

  const sheets = (
    <>
      <SeeAll
        open={open === 'see all'}
        session={session}
        current={next?.exercise}
        onJump={jump}
        onOneMore={oneMore}
        onAdd={() => setOpen('add')}
        onFinish={finish}
        onClose={() => setOpen(undefined)}
      />
      <PickExercise
        many
        open={open === 'add'}
        title="Add exercises"
        taken={session.exercises.map((exercise) => exercise.exerciseId)}
        onPick={add}
        onClose={() => setOpen(undefined)}
      />
    </>
  )

  if (!next) {
    return (
      <>
        <NothingLeft
          session={session}
          last={last}
          problem={problem}
          onSeeAll={() => setOpen('see all')}
          onAdd={() => setOpen('add')}
          onOneMore={oneMore}
          onFinish={finish}
        />
        {sheets}
      </>
    )
  }

  const swap = (id: string, everyTime: boolean) => {
    const { exercise } = next
    const inToday = (latest: Session, moment: Moment) => swapExercise(latest, exercise.id, id, moment, savedWorkout)
    if (!everyTime || !workout) return closeAndChange(inToday)

    closeAndChange(inToday, {
      id: workout.id,
      change: (latest, { now }) => swapEveryTime(latest, exercise, id, now, savedWorkout),
      onSaved: setWorkout,
    })
  }

  // Your changes are for one set, so they go once it's logged.
  const set = setKey(next.exercise, next.place)
  const numbers = changed?.set === set ? changed.numbers : next.start
  const isExtra = next.place >= next.exercise.sets

  return (
    <>
      <DoSet
        key={set}
        top={
          <>
            <TextButton onClick={() => setOpen('see all')}>
              {session.exercises.indexOf(next.exercise) + 1} of {session.exercises.length}, see all
            </TextButton>
            {isExtra ? (
              <TextButton onClick={() => setExtra(undefined)}>Not now</TextButton>
            ) : (
              <TextButton onClick={() => setOpen('change')}>Change this</TextButton>
            )}
          </>
        }
        next={next}
        numbers={numbers}
        last={last}
        restEndsAt={settings.restStartsItself ? restEnds(session) : undefined}
        onChange={(numbers) => setChanged({ set, numbers })}
        restSound={settings.restSound}
        onLog={() => {
          if (settings.restSound) getReadyToBeep()
          void change((latest, moment) => log(latest, next, extra, numbers, moment))
        }}
        problem={problem}
      />
      {sheets}
      <ChangeSheet
        open={open === 'change'}
        session={session}
        exercise={next.exercise}
        workout={workout}
        onSwap={swap}
        onSkip={() => closeAndChange((latest, { now }) => skipExercise(latest, next.exercise.id, now))}
        onClose={() => setOpen(undefined)}
      />
    </>
  )
}

/** Swapping an exercise keeps its ID, so this has the exercise too. Or the new one would start on the old one's weight. */
const setKey = ({ id, exerciseId }: SessionExercise, place: number) => `${id} ${exerciseId} ${place}`

/** If you've logged that set in another tab, or swapped it, this changes nothing and the screen catches up. */
function log(
  session: Session,
  { exercise, place, aim }: NextSet,
  extra: ExtraSet | undefined,
  done: SetNumbers,
  moment: Moment,
): Session {
  const current = currentExercise(session, extra)
  if (!current || setKey(current, nextPlace(session, current)) !== setKey(exercise, place)) return session
  return logSet(session, exercise.id, { target: aim, done }, moment)
}
