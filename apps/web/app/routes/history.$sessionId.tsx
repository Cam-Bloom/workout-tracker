import { sameAgain, throwAway } from '@workout/rules'
import { useState } from 'react'
import { data, useNavigate } from 'react-router'
import { Button, MainButton, TextLink } from '../parts/buttons'
import { Screen } from '../parts/Screen'
import { Sheet } from '../parts/Sheet'
import { changeSession, readSession } from '../phone/storage'
import { useSave } from '../phone/useSave'
import { useFinishedSession } from '../session/useSession'
import { useStart } from '../session/useStart'
import { WhatYouDid } from '../session/WhatYouDid'
import { sessionInWords } from '../words'
import type { Route } from './+types/history.$sessionId'

export const meta = ({ loaderData }: Route.MetaArgs) => [{ title: loaderData?.session.name }]

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const session = await readSession(params.sessionId)
  if (!session || session.finishedAt === null || session.deletedAt !== null) throw data(null, { status: 404 })
  return { session }
}

export default function PastWorkout({ loaderData }: Route.ComponentProps) {
  const { session, change, problem } = useFinishedSession(loaderData.session)
  const navigate = useNavigate()
  const { start, problem: startProblem } = useStart()
  const { save, problem: deleteProblem } = useSave()
  const [asking, setAsking] = useState(false)

  function remove() {
    setAsking(false)
    void save(async () => {
      await changeSession(session.id, (latest, { now }) => throwAway(latest, now))
      await navigate('/history', { replace: true })
    })
  }

  return (
    <Screen
      top={<TextLink to="/history">Back</TextLink>}
      problem={startProblem ?? deleteProblem ?? problem}
      action={<MainButton onClick={() => start(sameAgain(session))}>Do this one again</MainButton>}
    >
      <h1 className="font-display text-title font-extrabold">{session.name}</h1>
      <p className="text-dim">{sessionInWords(session)}</p>
      <WhatYouDid session={session} change={change} problem={problem} />
      <div className="mt-4">
        <Button onClick={() => setAsking(true)}>Delete this workout</Button>
      </div>
      <Sheet open={asking} onClose={() => setAsking(false)} title="Delete this workout?">
        <p className="mb-2">It won’t be in your history, or count towards what you lift next time.</p>
        <Button onClick={remove}>Delete it</Button>
      </Sheet>
    </Screen>
  )
}
