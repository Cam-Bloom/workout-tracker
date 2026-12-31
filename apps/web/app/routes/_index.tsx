import { emptyWorkout, lastDone, nextUpFirst, stillTraining, unfinishedSession, workoutMinutes } from '@workout/rules'
import type { Workout } from '@workout/shared'
import { useEffect } from 'react'
import { Link, redirect } from 'react-router'
import { MainButton, MainLink, TextButton, TextLink } from '../parts/buttons'
import { Row } from '../parts/Row'
import { Screen } from '../parts/Screen'
import { Tabs } from '../parts/Tabs'
import { rightNow } from '../phone/moment'
import { switchToNewVersion } from '../phone/serviceWorker'
import { readAccount, readSessions, readWorkouts } from '../phone/storage'
import { Unfinished } from '../session/Unfinished'
import { useStart } from '../session/useStart'
import { CouldntGet } from '../sync/CouldntGet'
import { OnlineLine } from '../sync/OnlineLine'
import { useAccountState } from '../sync/state'
import { count, lastDoneInWords } from '../words'
import type { Route } from './+types/_index'

export const meta = () => [{ title: 'Workouts' }]

export async function clientLoader() {
  const [workouts, sessions, account] = await Promise.all([readWorkouts(), readSessions(), readAccount()])
  const { now } = rightNow()
  const unfinished = unfinishedSession(sessions, now)
  if (unfinished && stillTraining(unfinished, now)) throw redirect(`/session/${unfinished.id}`)

  const inOrder = nextUpFirst(workouts, sessions)
  return {
    unfinished,
    workouts: inOrder.map((workout) => ({ workout, last: lastDone(workout.id, sessions) })),
    firstTime: workouts.length === 0 && sessions.length === 0,
    signedIn: account !== undefined,
  }
}

export default function Workouts({ loaderData: { unfinished, workouts, firstTime, signedIn } }: Route.ComponentProps) {
  const { start, problem } = useStart()
  const { couldntGet } = useAccountState()
  const [next, ...others] = workouts

  // You're not halfway through anything here, so it's a good time for a new version.
  useEffect(() => void switchToNewVersion(), [])

  // The time's in the key so that if a newer copy arrives, it starts again. You might be about to throw it away.
  if (unfinished) return <Unfinished key={`${unfinished.id} ${unfinished.updatedAt}`} session={unfinished} />

  const top = (
    <>
      <OnlineLine signedIn={signedIn} />
      <div className="ml-auto">{!firstTime && <TextLink to="/account">Account</TextLink>}</div>
    </>
  )

  if (firstTime && signedIn && couldntGet) {
    return <CouldntGet top={top} problem={problem} onStart={() => start(emptyWorkout)} />
  }

  if (!next) {
    return (
      <Screen top={top} problem={problem} action={<MainLink to="/plans">Pick a plan</MainLink>}>
        {firstTime ? (
          <h1 className="mb-4 font-display text-hero-long font-extrabold">How do you want to start?</h1>
        ) : (
          <Tabs />
        )}
        <p className="flex-1 text-heading">A ready-made plan is the easiest. You can change anything in it.</p>
        <TextLink to="/workouts/new">Build my own workout</TextLink>
        <TextButton onClick={() => start(emptyWorkout)}>Just start lifting</TextButton>
      </Screen>
    )
  }

  return (
    <Screen
      top={top}
      problem={problem}
      action={<MainButton onClick={() => start(next.workout)}>{startWords(next.workout.name)}</MainButton>}
    >
      <Tabs />
      <NextUp {...next} />
      <ul className="border-t-3">
        {others.map(({ workout, last }) => (
          <Row key={workout.id} title={workout.name} detail={lastDoneInWords(last)} to={`/workouts/${workout.id}`} />
        ))}
      </ul>
      <TextLink to="/workouts/new">New workout</TextLink>
      <TextButton onClick={() => start(emptyWorkout)}>Empty workout</TextButton>
      <TextLink to="/plans">See the plans</TextLink>
    </Screen>
  )
}

/** The name's left out if it's too long to fit on the button. */
function startWords(name: string): string {
  return name.length > 18 ? 'Start' : `Start ${name}`
}

/** The workout you've gone longest without. */
function NextUp({ workout, last }: { workout: Workout; last: string | null }) {
  // A long name would take up the whole screen at the bigger size.
  const size = workout.name.length > 24 ? 'text-hero-long' : 'text-hero'

  return (
    <Link to={`/workouts/${workout.id}`} className="block border-t-3 py-4">
      <span className="font-bold">Next up</span>
      <h2 className={`big-number mt-2 ${size}`}>{workout.name}</h2>
      <p className="mt-4">
        {count(workout.exercises.length, 'exercise')}, about {workoutMinutes(workout.exercises)} minutes
      </p>
      <p className="text-dim">{lastDoneInWords(last)}</p>
    </Link>
  )
}
