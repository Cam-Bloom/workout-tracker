import type { ReactNode } from 'react'

type ScreenProps = {
  /** Up to two small links or buttons along the top. */
  top?: ReactNode
  /** The main button. It's always in the same place, so you can find it without looking. */
  action?: ReactNode
  children: ReactNode
}

export function Screen({ top, action, children }: ScreenProps) {
  return (
    <div className="flex min-h-dvh flex-col px-screen pt-top">
      <header className="flex min-h-touch items-center justify-between">{top}</header>
      <main className="flex-1 pb-6">{children}</main>
      {action && <footer className="sticky bottom-0 bg-ground pt-3 pb-bottom">{action}</footer>}
    </div>
  )
}
