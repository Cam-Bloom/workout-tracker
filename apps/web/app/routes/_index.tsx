import { count } from '../words'
import { MainLink } from '../parts/buttons'
import { Row } from '../parts/Row'
import { Screen } from '../parts/Screen'
import { ScreenState } from '../parts/ScreenState'
import { readWorkouts } from '../phone/storage'
import type { Route } from './+types/_index'

export const meta = () => [{ title: 'Workouts' }]

export async function clientLoader() {
  const workouts = await readWorkouts()
  return { workouts: workouts.sort((a, b) => a.position - b.position) }
}

export default function Workouts({ loaderData: { workouts } }: Route.ComponentProps) {
  if (workouts.length === 0) {
    return (
      <ScreenState title="No workouts yet" action={<MainLink to="/plans">See the plans</MainLink>}>
        Start with a ready-made plan.
      </ScreenState>
    )
  }

  return (
    <Screen>
      <h1 className="font-display text-title font-extrabold">Workouts</h1>
      <ul className="mt-4 border-t-3">
        {workouts.map((workout) => (
          <Row key={workout.id} title={workout.name} detail={count(workout.exercises.length, 'exercise')} />
        ))}
      </ul>
    </Screen>
  )
}
