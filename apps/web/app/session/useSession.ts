import { isOver, type Moment } from '@workout/rules'
import type { Session, Workout } from '@workout/shared'
import { useEffect, useState } from 'react'
import { changeSession, changeSessionAndWorkout, readSession } from '../phone/storage'
import { useSave } from '../phone/useSave'

type Change = (session: Session, moment: Moment) => Session

/** A change to the saved workout, for when it isn't just for today. */
type WorkoutChange = {
  id: string
  change: (workout: Workout, moment: Moment) => Workout
  onSaved: (workout: Workout) => void
}

/**
 * A workout you're doing, or did. Every change is saved on the phone before it shows on screen.
 * `leaveAlone` says when not to change it. Normally that's once it's over, but you can still fix a finished one.
 */
export function useSession(saved: Session, { leaveAlone = isOver, inTurn = false } = {}) {
  const { id } = saved
  const [session, setSession] = useState(saved)
  // A newer one's come from your account.
  if (saved.updatedAt > session.updatedAt) setSession(saved)
  const { save, problem } = useSave({ inTurn })

  const change = (make: Change, inWorkout?: WorkoutChange) =>
    save(async () => {
      // If you've finished it or thrown it away in another tab, it's left alone and the screen catches up.
      const unlessOver: Change = (stored, moment) => (leaveAlone(stored) ? stored : make(stored, moment))
      if (!inWorkout) {
        setSession(await changeSession(id, unlessOver))
        return
      }
      const saved = await changeSessionAndWorkout([id, unlessOver], [inWorkout.id, inWorkout.change])
      setSession(saved.session)
      inWorkout.onSaved(saved.workout)
    })

  // You might have carried on in another tab, so this looks again when you come back.
  useEffect(() => {
    async function lookAgain() {
      const stored = document.visibilityState === 'visible' && (await readSession(id))
      if (stored) setSession(stored)
    }
    const onChange = () => void lookAgain().catch(console.error)
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [id])

  return { session, change, problem }
}

/** One you've finished, so you can fix the numbers in it. You can fix a second one while the first's still saving. */
export function useFinishedSession(saved: Session) {
  return useSession(saved, { leaveAlone: (session) => session.deletedAt !== null, inTurn: true })
}
