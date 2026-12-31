import type { ReactNode } from 'react'
import { useRevalidator } from 'react-router'
import { MainButton, TextButton } from '../parts/buttons'
import { Screen } from '../parts/Screen'
import { Problem, useSave } from '../phone/useSave'
import { getTraining } from './sync'

type CouldntGetProps = {
  top: ReactNode
  onStart: () => void
  /** If starting a workout went wrong. */
  problem: string | undefined
}

/** For a new phone that can't reach your account yet. Without it, it'd look like all your workouts had gone. */
export function CouldntGet({ top, onStart, problem }: CouldntGetProps) {
  const { revalidate } = useRevalidator()
  const { save, problem: stillCant } = useSave()

  const tryAgain = () =>
    save(async () => {
      await getTraining().catch(() => {
        throw new Problem('It’s not going through. Try again when you’ve got more signal.')
      })
      await revalidate()
    })

  return (
    <Screen top={top} problem={problem ?? stillCant} action={<MainButton onClick={tryAgain}>Try again</MainButton>}>
      <h1 className="mb-4 font-display text-hero-long font-extrabold">We couldn’t get your training</h1>
      <p className="flex-1 text-heading">
        Anything you’ve saved is still in your account. It’ll show up here once we can reach it.
      </p>
      <TextButton onClick={onStart}>Just start lifting</TextButton>
    </Screen>
  )
}
