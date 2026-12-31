import { useState, type SyntheticEvent } from 'react'
import { redirect, useNavigate, useSearchParams } from 'react-router'
import { askForCode, signInWithGoogle } from '../account/signIn'
import { Button, MainButton, TextLink } from '../parts/buttons'
import { Field } from '../parts/Field'
import { Screen } from '../parts/Screen'
import { readAccount } from '../phone/storage'
import { useSave } from '../phone/useSave'
import { accountState } from '../sync/state'
import type { Route } from './+types/sign-in._index'

export const meta = () => [{ title: 'Sign in' }]

const googleProblems: Record<string, string | undefined> = {
  google: 'Google didn’t sign you in. Try again, or use your email.',
  other: 'That Google account isn’t the one this phone’s been using. To swap, sign out on the account page first.',
}

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const before = await readAccount()
  // Coming back from Google starts the app again, so it might not know you're signed out yet.
  const googleProblem = new URL(request.url).searchParams.has('error')
  if (before && !accountState().signedOut && !googleProblem) throw redirect('/')
  return { before: before?.email }
}

export default function SignIn({ loaderData: { before } }: Route.ComponentProps) {
  const navigate = useNavigate()
  const { save, problem } = useSave()
  const [email, setEmail] = useState(before ?? '')
  const [address] = useSearchParams()
  const googleProblem = googleProblems[address.get('error') ?? '']

  function send(event: SyntheticEvent) {
    event.preventDefault()
    void save(async () => {
      await askForCode(email)
      // It's kept out of the address, so your email doesn't end up in anyone's logs.
      await navigate('/sign-in/code', { state: { email } })
    })
  }

  return (
    <Screen
      top={<TextLink to="/">Not now</TextLink>}
      problem={problem ?? googleProblem}
      action={
        <MainButton type="submit" form="email" disabled={!email.includes('@')}>
          Send me a code
        </MainButton>
      }
    >
      <h1 className="font-display text-hero-long font-extrabold">{before ? 'Sign in again' : 'Keep your training'}</h1>
      <p className="mt-4 mb-6 text-heading">
        {before
          ? `This phone has ${before}’s training on it, so use the same account.`
          : 'Sign in and it’s safe if you lose your phone.'}
      </p>
      <Button onClick={() => save(signInWithGoogle)}>Continue with Google</Button>
      <p className="mt-6 mb-2">Or use your email. There’s no password. We send you six numbers.</p>
      <form id="email" onSubmit={send} noValidate>
        <Field label="Your email" type="email" autoComplete="email" value={email} onChange={setEmail} />
      </form>
      <p className="mt-6">Signing in means you’re happy with this:</p>
      <TextLink to="/privacy">Your data, and the rules</TextLink>
    </Screen>
  )
}
