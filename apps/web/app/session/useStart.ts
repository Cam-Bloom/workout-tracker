import { startSession, unfinishedSession, type Startable } from '@workout/rules'
import { useNavigate } from 'react-router'
import { rightNow } from '../phone/moment'
import { askToKeepData, readSessions, saveSession } from '../phone/storage'
import { useSave } from '../phone/useSave'

/** For a Start button. If you're already in the middle of a workout, it goes back to that one. */
export function useStart() {
  const navigate = useNavigate()
  const { save, problem } = useSave()

  const start = (workout: Startable) =>
    save(async () => {
      const moment = rightNow()
      // The first screen knows what to do with it.
      if (unfinishedSession(await readSessions(), moment.now)) return navigate('/')

      const session = startSession(workout, moment)
      await saveSession(session)
      void askToKeepData()
      await navigate(`/session/${session.id}`)
    })

  return { start, problem }
}
