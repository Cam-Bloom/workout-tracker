import { fixSet, loggedSets, removeFinishedSet } from '@workout/rules'
import { getExercise, type Session } from '@workout/shared'
import { useState } from 'react'
import { Row } from '../parts/Row'
import { setsInWords } from '../words'
import { FixSets } from './FixSets'
import type { useSession } from './useSession'

type WhatYouDidProps = Pick<ReturnType<typeof useSession>, 'change' | 'problem'> & { session: Session }

/** Every set you logged in a workout, by exercise. Tap one to fix a number. */
export function WhatYouDid({ session, change, problem }: WhatYouDidProps) {
  const [fixing, setFixing] = useState<string>()
  const done = session.exercises.filter((line) => line.logged.length > 0)
  const line = done.find(({ id }) => id === fixing)

  return (
    <>
      <ul className="mt-6 border-t-3">
        {done.map(({ id, exerciseId, logged }) => {
          const exercise = getExercise(exerciseId)
          const sets = setsInWords(exercise, logged)
          return <Row key={id} title={exercise.name} detail={sets} right="Fix" onClick={() => setFixing(id)} />
        })}
      </ul>
      {line && (
        <FixSets
          line={line}
          canRemove={loggedSets(session).length > 1}
          problem={problem}
          onFix={(setId, changed) => change((latest, { now }) => fixSet(latest, setId, changed, now))}
          onRemove={(setId) => change((latest, { now }) => removeFinishedSet(latest, setId, now))}
          onClose={() => setFixing(undefined)}
        />
      )}
    </>
  )
}
