import { useState } from 'react'
import { useNavigate } from 'react-router'
import { giveFile, trainingFile } from '../account/download'
import { RestSettings } from '../account/RestSettings'
import { signOut } from '../account/signIn'
import { Button, MainLink, TextLink } from '../parts/buttons'
import { Row } from '../parts/Row'
import { Screen } from '../parts/Screen'
import { Sheet } from '../parts/Sheet'
import { clearPhone, readAccount, readSettings, readUnsent } from '../phone/storage'
import { Problem, useSave } from '../phone/useSave'
import { sendWhatsNew } from '../sync/keepSending'
import { useAccountState } from '../sync/state'
import type { Route } from './+types/account'

export const meta = () => [{ title: 'Account' }]

export async function clientLoader() {
  const [account, settings] = await Promise.all([readAccount(), readSettings()])
  return { account, settings }
}

export default function AccountPage({ loaderData: { account, settings } }: Route.ComponentProps) {
  return (
    <Screen
      top={<TextLink to="/">Back</TextLink>}
      action={!account && <MainLink to="/sign-in">Sign in</MainLink>}
    >
      <h1 className="mb-4 font-display text-title font-extrabold">Account</h1>
      <ul className="mb-6 border-t-3">
        <Row title={account?.email ?? 'Not signed in'} detail={<WhereItIs signedIn={account !== undefined} />} />
        <Row title="Weights" right="kg" />
      </ul>
      <RestSettings saved={settings} />
      <Download />
      {account && <SignOut />}
      {account && <TextLink to="/delete-account">Delete my account</TextLink>}
      <TextLink to="/privacy">Your data, and the rules</TextLink>
    </Screen>
  )
}

function WhereItIs({ signedIn }: { signedIn: boolean }) {
  const { signedOut, waiting } = useAccountState()
  if (!signedIn) return 'Your training’s only on this phone'
  return signedOut || waiting ? 'Some of your training’s only on this phone' : 'Your training’s saved online'
}

function Download() {
  const { save, problem } = useSave()

  const give = () =>
    save(async () => {
      const file = await trainingFile(new Date())
      await giveFile(file).catch(() => {
        throw new Problem('That didn’t download. Try again.')
      })
    })

  return (
    <div className="mb-4">
      <Button onClick={give}>Download my training</Button>
      <p role="alert" className="mt-2 font-bold text-error">
        {problem}
      </p>
    </div>
  )
}

/** It clears the phone too, because the next person to use it might not be you. */
function SignOut() {
  const navigate = useNavigate()
  const { save, problem } = useSave()
  const [asking, setAsking] = useState(false)

  async function leave() {
    setAsking(false)
    await signOut()
    await clearPhone()
    await navigate('/', { replace: true })
  }

  async function sendThenLeave() {
    await sendWhatsNew()
    const unsent = await readUnsent()
    if (unsent.length > 0) setAsking(true)
    else await leave()
  }

  return (
    <>
      <Button onClick={() => save(sendThenLeave)}>Sign out</Button>
      <p role="alert" className="mt-2 font-bold text-error">
        {problem}
      </p>
      <Sheet open={asking} onClose={() => setAsking(false)} title="Not everything’s saved online">
        <p className="mb-2">If you sign out now, you’ll lose what’s only on this phone.</p>
        <TextLink to="/not-sent">See what that is</TextLink>
        <Button onClick={() => save(leave)}>Sign out and lose it</Button>
      </Sheet>
    </>
  )
}
