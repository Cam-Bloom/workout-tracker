import { byWeek } from '@workout/rules'
import { Row } from '../parts/Row'
import { Screen } from '../parts/Screen'
import { Tabs } from '../parts/Tabs'
import { rightNow } from '../phone/moment'
import { readSessions } from '../phone/storage'
import { sessionInWords, weekInWords } from '../words'
import type { Route } from './+types/history._index'

export const meta = () => [{ title: 'History' }]

export async function clientLoader() {
  return { weeks: byWeek(await readSessions()), now: rightNow().now }
}

export default function History({ loaderData: { weeks, now } }: Route.ComponentProps) {
  return (
    <Screen>
      <Tabs />
      {weeks.length === 0 && <p className="text-heading">Nothing here yet. Workouts show up when you finish them.</p>}
      {weeks.map(({ week, sessions }) => (
        <section key={week} className="mb-8">
          <h2 className="mb-2 text-heading font-bold">{weekInWords(week, now)}</h2>
          <ul className="border-t-3">
            {sessions.map((session) => (
              <Row
                key={session.id}
                title={session.name}
                detail={sessionInWords(session)}
                to={`/history/${session.id}`}
              />
            ))}
          </ul>
        </section>
      ))}
    </Screen>
  )
}
