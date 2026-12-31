import { useEffect, type ReactNode } from 'react'
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router'
import type { Route } from './+types/root'
import './app.css'
import { MainButton } from './parts/buttons'
import { ignoreDoubleTaps } from './parts/doubleTaps'
import { NotFound, ScreenState } from './parts/ScreenState'
import { startServiceWorker } from './phone/serviceWorker'
import { keepSending } from './sync/keepSending'
import { useNewestTraining } from './sync/useNewestTraining'

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <Meta />
        <Links />
      </head>
      <body>
        {/* Keeps every screen under a pad or sheet that's open, even if the screen changes while it is. */}
        <div className="isolate">{children}</div>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function App() {
  useEffect(() => void startServiceWorker(), [])
  useEffect(() => ignoreDoubleTaps(), [])
  useEffect(() => keepSending(), [])
  useNewestTraining()
  return <Outlet />
}

// Shown while the app loads. It's the only part that's in the HTML file itself.
export function HydrateFallback() {
  return null
}

/** Shows instead of the screen if there's an error we didn't expect. */
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />

  return (
    <ScreenState
      title="Something went wrong"
      action={<MainButton onClick={() => window.location.reload()}>Try again</MainButton>}
    >
      What you’ve logged is still saved on your phone.
    </ScreenState>
  )
}
