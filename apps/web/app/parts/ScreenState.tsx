import type { ReactNode } from 'react'
import { MainLink } from './buttons'
import { Screen } from './Screen'

type ScreenStateProps = {
  title: string
  /** One line on what to do about it. */
  children: ReactNode
  action: ReactNode
}

/** For when a screen has nothing to show: it's empty, or something's gone wrong. */
export function ScreenState({ title, children, action }: ScreenStateProps) {
  return (
    <Screen action={action}>
      <h1 className="font-display text-hero-long font-extrabold">{title}</h1>
      <p className="mt-4 text-heading">{children}</p>
    </Screen>
  )
}

export function NotFound() {
  return (
    <ScreenState title="That page isn’t here" action={<MainLink to="/">Go to my workouts</MainLink>}>
      The link might be old, or it’s been deleted.
    </ScreenState>
  )
}
