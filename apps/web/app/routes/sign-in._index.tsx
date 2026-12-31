import { useState, type SyntheticEvent } from 'react'
import { redirect, useNavigate, useSearchParams } from 'react-router'
import { askForCode, signInWithGoogle } from '../account/signIn'
import { Button, MainButton, TextLink } from '../parts/buttons'
import { Field } from '../parts/Field'
import { Screen } from '../parts/Screen'
import { readAccount } from '../phone/storage'
import { useSave } from '../phone/useSave'

export const meta = () => [{ title: 'Sign in' }]

export async function clientLoader() {
  if (await readAccount()) throw redirect('/')
}

export default function SignIn() {
  const navigate = useNavigate()
  const { save, problem } = useSave()
  const [email, setEmail] = useState('')
  const [address] = useSearchParams()
  const googleProblem = address.has('error') ? 'Google didn’t sign you in. Try again, or use your email.' : undefined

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
      <h1 className="font-display text-hero-long font-extrabold">Keep your training</h1>
      <p className="mt-4 mb-6 text-heading">
        Sign in and it’s safe if you lose your phone.
      </p>
      <Button onClick={() => save(signInWithGoogle)}>Continue with Google</Button>
      <p className="mt-6 mb-2">Or use your email. There’s no password. We send you six numbers.</p>
      <form id="email" onSubmit={send} noValidate>
        <Field label="Your email" type="email" autoComplete="email" value={email} onChange={setEmail} />
      </form>
    </Screen>
  )
}
