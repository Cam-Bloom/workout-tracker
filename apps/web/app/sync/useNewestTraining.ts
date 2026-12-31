import { useEffect } from 'react'
import { useRevalidator } from 'react-router'
import { setAccountState, SignedOut } from './state'
import { getTraining } from './sync'

/**
 * Gets what you've done on another phone, then shows it. It's for every page, when you open the app or come back to it.
 * Changing an old copy of a workout would replace the newer one, and lose what's in it.
 */
export function useNewestTraining() {
  const { revalidate } = useRevalidator()
  useEffect(() => {
    async function getNewest() {
      try {
        if (await getTraining()) await revalidate()
      } catch (error) {
        // With no signal, you see what's on this phone.
        console.error(error)
        if (error instanceof SignedOut) setAccountState('signed out')
      }
    }
    const onChange = () => document.visibilityState === 'visible' && void getNewest()
    document.addEventListener('visibilitychange', onChange)
    window.addEventListener('online', getNewest)
    void getNewest()
    return () => {
      document.removeEventListener('visibilitychange', onChange)
      window.removeEventListener('online', getNewest)
    }
  }, [revalidate])
}
