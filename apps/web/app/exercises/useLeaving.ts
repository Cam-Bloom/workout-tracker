import { useEffect } from 'react'
import { useBlocker } from 'react-router'

type Leaving = {
  /** The exercise list is open. Going back closes it, and you stay where you are. */
  listOpen: boolean
  closeList: () => void
  /** Whether there's anything you'd lose by leaving. Then it asks first. */
  unsaved?: () => boolean
}

/**
 * For a page where you pick exercises. Going back would leave the page, and lose what you've picked.
 * React Router only allows one of these on a page, so this does the list and the question together.
 */
export function useLeaving({ listOpen, closeList, unsaved }: Leaving) {
  const blocker = useBlocker(() => listOpen || unsaved?.() === true)
  const blocked = blocker.state === 'blocked'

  useEffect(() => {
    if (!blocked || !listOpen) return
    blocker.reset()
    closeList()
  }, [blocked, listOpen, blocker, closeList])

  return {
    asking: blocked && !listOpen,
    stay: () => blocker.reset?.(),
    leave: () => blocker.proceed?.(),
  }
}
