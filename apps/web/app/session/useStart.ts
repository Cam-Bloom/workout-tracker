import { startSession } from '@workout/rules'
import type { Workout } from '@workout/shared'
import { useNavigate } from 'react-router'
import { rightNow } from '../phone/moment'
import { saveSession } from '../phone/storage'
import { useSave } from '../phone/useSave'

/** For a Start button. */
export function useStart() {
  const navigate = useNavigate()
  const { save, problem } = useSave()

  const start = (workout: Workout) =>
    save(async () => {
      const session = startSession(workout, rightNow())
      await saveSession(session)
      await navigate(`/session/${session.id}`)
    })

  return { start, problem }
}
