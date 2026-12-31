import { startSession, unfinishedSession } from '@workout/rules'
import type { Workout } from '@workout/shared'
import { useNavigate } from 'react-router'
import { rightNow } from '../phone/moment'
import { readSessions, saveSession } from '../phone/storage'
import { useSave } from '../phone/useSave'

/** For a Start button. If you're already in the middle of a workout, it goes back to that one. */
export function useStart() {
  const navigate = useNavigate()
  const { save, problem } = useSave()

  const start = (workout: Workout) =>
    save(async () => {
      // The first screen knows what to do with it.
      if (unfinishedSession(await readSessions())) return navigate('/')

      const session = startSession(workout, rightNow())
      await saveSession(session)
      await navigate(`/session/${session.id}`)
    })

  return { start, problem }
}
