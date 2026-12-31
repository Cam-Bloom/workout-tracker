import { newWorkout } from '@workout/rules'
import { rightNow } from '../phone/moment'
import { readSessions, readWorkouts } from '../phone/storage'
import { BuildWorkout } from '../workouts/BuildWorkout'
import type { Route } from './+types/workouts.new'

export const meta = () => [{ title: 'New workout' }]

export async function clientLoader() {
  const [workouts, sessions] = await Promise.all([readWorkouts(), readSessions()])
  return { workout: newWorkout(workouts, rightNow()), sessions }
}

export default function NewWorkout({ loaderData }: Route.ComponentProps) {
  return <BuildWorkout isNew {...loaderData} />
}
