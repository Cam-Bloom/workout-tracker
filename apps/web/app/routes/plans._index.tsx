import { plans, type Plan } from '@workout/shared'
import { useSearchParams } from 'react-router'
import { Button, TextLink } from '../parts/buttons'
import { Chip } from '../parts/Chip'
import { Row } from '../parts/Row'
import { Screen } from '../parts/Screen'
import { planLength } from '../words'

export const meta = () => [{ title: 'Ready-made plans' }]

type Goal = Plan['goals'][number]

const days = [...new Set(plans.map((plan) => plan.days))].sort()
const goals: Record<Goal, string> = { muscle: 'Muscle', strength: 'Strength', speed: 'Speed', start: 'Starting out' }

// The filters are in the address, so they're still on when you come back from looking at a plan.
export default function Plans() {
  const [filters, setFilters] = useSearchParams()
  const found = plans.filter((plan) => suits(plan, filters.get('days'), filters.get('goal')))

  function chip(filter: 'days' | 'goal', value: string, words: string) {
    const on = filters.get(filter) === value
    const change = () =>
      setFilters(
        (latest) => {
          const changed = new URLSearchParams(latest)
          if (on) changed.delete(filter)
          else changed.set(filter, value)
          return changed
        },
        { replace: true },
      )
    return (
      <Chip key={value} on={on} onClick={change}>
        {words}
      </Chip>
    )
  }

  return (
    <Screen top={<TextLink to="/">Back</TextLink>}>
      <h1 className="font-display text-title font-extrabold">Ready-made plans</h1>
      <p className="mt-4 mb-2 font-bold">Days a week</p>
      <div className="flex gap-2">{days.map((number) => chip('days', `${number}`, `${number}`))}</div>
      <p className="mt-4 mb-2 font-bold">What you’re after</p>
      <div className="flex flex-wrap gap-2">{Object.entries(goals).map(([goal, words]) => chip('goal', goal, words))}</div>

      {found.length > 0 ? (
        <ul className="mt-6 border-t-3">
          {found.map((plan) => (
            <Row
              key={plan.id}
              title={plan.name}
              detail={planLength(plan.workouts)}
              to={`/plans/${plan.id}?${filters}`}
            />
          ))}
        </ul>
      ) : (
        <div className="mt-6 flex flex-col gap-4 border-t-3 pt-4">
          <p>There isn’t a plan like that yet.</p>
          <Button onClick={() => setFilters({}, { replace: true })}>Show them all</Button>
        </div>
      )}
    </Screen>
  )
}

function suits(plan: Plan, days: string | null, goal: string | null): boolean {
  const rightDays = days === null || `${plan.days}` === days
  const rightGoal = goal === null || plan.goals.some((item) => item === goal)
  return rightDays && rightGoal
}
