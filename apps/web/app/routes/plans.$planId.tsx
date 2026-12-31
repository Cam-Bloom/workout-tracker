import { copyPlan, hasPlan } from '@workout/rules'
import { getExercise, plans, type PlanWorkout } from '@workout/shared'
import { data, useLocation, useNavigate } from 'react-router'
import { MainButton, TextLink } from '../parts/buttons'
import { Row } from '../parts/Row'
import { Screen } from '../parts/Screen'
import { rightNow } from '../phone/moment'
import { askToKeepData, readWorkouts, saveWorkouts } from '../phone/storage'
import { useSave } from '../phone/useSave'
import { planSetsAndReps } from '../words'
import type { Route } from './+types/plans.$planId'

export const meta = ({ loaderData }: Route.MetaArgs) => [{ title: loaderData?.plan.name }]

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const plan = plans.find((item) => item.id === params.planId)
  if (!plan) throw data(null, { status: 404 })
  return { plan, workouts: await readWorkouts() }
}

export default function PlanPage({ loaderData: { plan, workouts } }: Route.ComponentProps) {
  const navigate = useNavigate()
  const { search } = useLocation()
  const { save, problem } = useSave()
  const added = hasPlan(plan, workouts)

  const add = () =>
    save(async () => {
      // Looks again first, in case you've added it in another tab.
      const latest = await readWorkouts()
      if (!hasPlan(plan, latest)) await saveWorkouts(copyPlan(plan, latest, rightNow()))
      void askToKeepData()
      await navigate('/')
    })

  return (
    <Screen
      top={<TextLink to={`/plans${search}`}>Back</TextLink>}
      problem={problem}
      action={
        <MainButton onClick={add} disabled={added}>
          {added ? 'You’ve got this one' : 'Add to my workouts'}
        </MainButton>
      }
    >
      <h1 className="font-display text-title font-extrabold">{plan.name}</h1>
      <p className="mt-3">{plan.about}</p>
      {plan.workouts.map((workout) => (
        <Exercises key={workout.id} workout={workout} />
      ))}
    </Screen>
  )
}

function Exercises({ workout }: { workout: PlanWorkout }) {
  return (
    <section className="mt-8">
      <h2 className="font-display text-title font-extrabold">{workout.name}</h2>
      <p className="text-dim">About {workout.minutes} minutes</p>
      <ul className="mt-3 border-t-3">
        {workout.exercises.map((line) => (
          <Row key={line.exercise} title={getExercise(line.exercise).name} detail={planSetsAndReps(line)} />
        ))}
      </ul>
    </section>
  )
}
