import { data } from 'react-router'
import { readSessions, readWorkout } from '../phone/storage'
import { BuildWorkout } from '../workouts/BuildWorkout'
import type { Route } from './+types/workouts.$workoutId_.edit'

export const meta = ({ loaderData }: Route.MetaArgs) => [{ title: `Change ${loaderData?.workout.name}` }]

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const [workout, sessions] = await Promise.all([readWorkout(params.workoutId), readSessions()])
  if (!workout || workout.deletedAt !== null) throw data(null, { status: 404 })
  return { workout, sessions }
}

export default function EditWorkout({ loaderData }: Route.ComponentProps) {
  return <BuildWorkout isNew={false} {...loaderData} />
}
