import { lastDone, nextUpFirst, workoutMinutes } from '@workout/rules'
import type { Workout } from '@workout/shared'
import { Link } from 'react-router'
import { MainButton, MainLink, TextLink } from '../parts/buttons'
import { Row } from '../parts/Row'
import { Screen } from '../parts/Screen'
import { ScreenState } from '../parts/ScreenState'
import { readSessions, readWorkouts } from '../phone/storage'
import { useStart } from '../session/useStart'
import { count, lastDoneInWords } from '../words'
import type { Route } from './+types/_index'

export const meta = () => [{ title: 'Workouts' }]

export async function clientLoader() {
  const [workouts, sessions] = await Promise.all([readWorkouts(), readSessions()])
  return nextUpFirst(workouts, sessions).map((workout) => ({ workout, last: lastDone(workout.id, sessions) }))
}

export default function Workouts({ loaderData: [next, ...others] }: Route.ComponentProps) {
  const { start, problem } = useStart()

  if (!next) {
    return (
      <ScreenState title="No workouts yet" action={<MainLink to="/plans">See the plans</MainLink>}>
        Start with a ready-made plan.
      </ScreenState>
    )
  }

  return (
    <Screen
      problem={problem}
      action={<MainButton onClick={() => start(next.workout)}>{startWords(next.workout.name)}</MainButton>}
    >
      <h1 className="font-display text-title font-extrabold">Workouts</h1>
      <NextUp {...next} />
      <ul className="border-t-3">
        {others.map(({ workout, last }) => (
          <Row key={workout.id} title={workout.name} detail={lastDoneInWords(last)} to={`/workouts/${workout.id}`} />
        ))}
      </ul>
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
    <Link to={`/workouts/${workout.id}`} className="mt-4 block border-t-3 py-4">
      <span className="font-bold">Next up</span>
      <h2 className={`big-number mt-2 ${size}`}>{workout.name}</h2>
      <p className="mt-4">
        {count(workout.exercises.length, 'exercise')}, about {workoutMinutes(workout.exercises)} minutes
      </p>
      <p className="text-dim">{lastDoneInWords(last)}</p>
    </Link>
  )
}
