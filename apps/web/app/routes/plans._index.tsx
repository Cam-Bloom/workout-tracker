import { plans } from '@workout/shared'
import { TextLink } from '../parts/buttons'
import { Row } from '../parts/Row'
import { Screen } from '../parts/Screen'
import { planLength } from '../words'

export const meta = () => [{ title: 'Ready-made plans' }]

export default function Plans() {
  return (
    <Screen top={<TextLink to="/">Back</TextLink>}>
      <h1 className="font-display text-title font-extrabold">Ready-made plans</h1>
      <ul className="mt-4 border-t-3">
        {plans.map((plan) => (
          <Row key={plan.id} title={plan.name} detail={planLength(plan.workouts)} to={`/plans/${plan.id}`} />
        ))}
      </ul>
    </Screen>
  )
}
