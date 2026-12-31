import { finishSession, loggedSets, plannedSets, throwAway } from '@workout/rules'
import type { Session } from '@workout/shared'
import { useState } from 'react'
import { Navigate, useRevalidator } from 'react-router'
import { Button, MainLink } from '../parts/buttons'
import { Screen } from '../parts/Screen'
import { Sheet } from '../parts/Sheet'
import { count, shortDay } from '../words'
import { useSession } from './useSession'

/** Shows instead of your workouts, so a workout you forgot about gets sorted out before you start another. */
export function Unfinished({ session: saved }: { session: Session }) {
  const { revalidate } = useRevalidator()
  const { session, change, problem } = useSession(saved)
  const [asking, setAsking] = useState(false)
  const done = loggedSets(session).length

  const keep = () => change((latest, { now }) => finishSession(latest, now))

  async function remove() {
    setAsking(false)
    await change((latest, { now }) => throwAway(latest, now))
    // Shows your workouts, now that this one's out of the way.
    await revalidate()
  }

  if (session.finishedAt !== null) return <Navigate to={`/session/${session.id}/done`} />

  return (
    <Screen problem={problem} action={<MainLink to={`/session/${session.id}`}>Carry on</MainLink>}>
      <h1 className="flex-1 font-display text-hero-long font-extrabold">You didn’t finish {session.workoutId === null ? 'your workout' : session.name}</h1>
      <p className="mb-4 text-heading">
        You logged {done} of {count(plannedSets(session), 'set')} on {shortDay(session.startedAt)}.
      </p>
      <div className="flex flex-col gap-2">
        <Button onClick={() => setAsking(true)}>Throw it away</Button>
        <Button onClick={keep}>Save what I did</Button>
      </div>
      <Sheet open={asking} onClose={() => setAsking(false)} title={`Throw away ${count(done, 'set')}?`}>
        <p className="mb-2">This won’t be in your history, or count towards what you lift next time.</p>
        <Button onClick={remove}>Throw it away</Button>
        <Button onClick={() => setAsking(false)}>Keep it</Button>
      </Sheet>
    </Screen>
  )
}
