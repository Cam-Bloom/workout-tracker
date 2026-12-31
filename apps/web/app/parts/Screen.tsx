import { useEffect, useRef, type ReactNode } from 'react'
import { BarColour } from './BarColour'

type ScreenProps = {
  /** Up to two small links or buttons along the top. */
  top?: ReactNode
  /** The main button. It's always in the same place, so you can find it without looking. */
  action?: ReactNode
  /** Something that went wrong, like a save. It shows just above the main button. */
  problem?: string | undefined
  /** How much of your rest is left, from 1 down to 0. The whole screen turns amber. */
  rest?: number
  children: ReactNode
}

export function Screen({ top, action, problem, rest, children }: ScreenProps) {
  const resting = rest !== undefined
  // Resting uses the light colours, even when your phone's in dark mode.
  const colours = resting ? 'scheme-light bg-rest' : 'bg-ground'

  const main = useRef<HTMLElement>(null)
  // The button you pressed goes when the screen changes. Without this, a keyboard or screen reader starts again at the top.
  useEffect(() => {
    if (document.activeElement === document.body) main.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div className={`flex min-h-dvh flex-col text-ink ${colours}`}>
      <BarColour resting={resting} />
      <div className="relative isolate flex flex-1 flex-col px-screen pt-top">
        {resting && <RestSpent left={rest} />}
        <header className="flex min-h-touch items-center justify-between">{top}</header>
        <main ref={main} tabIndex={-1} className="flex flex-1 flex-col pb-1 outline-none">{children}</main>
      </div>
      {action && (
        <footer className="sticky bottom-0 bg-inherit px-screen pt-3 pb-bottom">
          <p role="alert" className={`font-bold ${resting ? '' : 'text-error'}`}>
            {problem}
          </p>
          {action}
        </footer>
      )}
    </div>
  )
}

/** Darker amber that comes down from the top as your rest goes. It gets to the main button when the rest's over. */
function RestSpent({ left }: { left: number }) {
  return (
    <div
      aria-hidden
      className="absolute inset-0 -z-10 origin-top bg-rest-spent transition-transform duration-1000 ease-linear motion-reduce:transition-none"
      style={{ transform: `scaleY(${1 - left})` }}
    />
  )
}
