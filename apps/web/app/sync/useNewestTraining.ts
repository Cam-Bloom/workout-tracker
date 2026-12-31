import { useEffect } from 'react'
import { useRevalidator } from 'react-router'
import { setAccountState, SignedOut } from './state'
import { getTraining } from './sync'

/** Gets what you've done on another phone, then shows it. With no signal, you see what's on this one. */
export function useNewestTraining(signedIn: boolean) {
  const { revalidate } = useRevalidator()
  useEffect(() => {
    if (!signedIn) return
    getTraining()
      .then((somethingNew) => (somethingNew ? revalidate() : undefined))
      .catch((error: unknown) => {
        console.error(error)
        if (error instanceof SignedOut) setAccountState('signed out')
      })
  }, [signedIn, revalidate])
}
