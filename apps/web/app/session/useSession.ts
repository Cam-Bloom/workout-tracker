import { isOver, type Moment } from '@workout/rules'
import type { Session } from '@workout/shared'
import { useEffect, useState } from 'react'
import { changeSession, readSession } from '../phone/storage'
import { useSave } from '../phone/useSave'

type Change = (session: Session, moment: Moment) => Session

/** The workout you're doing. Every change is saved on the phone before it shows on screen. */
export function useSession(saved: Session) {
  const { id } = saved
  const [session, setSession] = useState(saved)
  const { save, problem } = useSave()

  /** `first` is anything else to save. If that goes wrong, nothing changes, so you can try again. */
  const change = (make: Change, first?: () => Promise<unknown>) =>
    save(async () => {
      await first?.()
      // If you've finished it or thrown it away in another tab, it's left alone and the screen catches up.
      const changed = await changeSession(id, (stored, moment) => (isOver(stored) ? stored : make(stored, moment)))
      setSession(changed)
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
