import { useEffect } from 'react'
import { useRevalidator } from 'react-router'
import { getTraining } from './sync'

/** Gets what you've done on another phone, then shows it. With no signal, you see what's on this one. */
export function useNewestTraining(signedIn: boolean) {
  const { revalidate } = useRevalidator()
  useEffect(() => {
    if (!signedIn) return
    getTraining()
      .then((somethingNew) => (somethingNew ? revalidate() : undefined))
      .catch(console.error)
  }, [signedIn, revalidate])
}
