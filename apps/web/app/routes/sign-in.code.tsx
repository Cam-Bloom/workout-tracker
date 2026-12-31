import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { askForCode, signInWith } from '../account/signIn'
import { TextButton, TextLink } from '../parts/buttons'
import { Field } from '../parts/Field'
import { Screen } from '../parts/Screen'
import { saveAccount } from '../phone/storage'
import { useSave } from '../phone/useSave'

export const meta = () => [{ title: 'Your code' }]

export default function Code() {
  const email: string | undefined = useLocation().state?.email
  // Someone's opened this page by itself, so there's no code to wait for.
  if (!email) return <Navigate to="/sign-in" replace />
  return <TypeCode email={email} />
}

function TypeCode({ email }: { email: string }) {
  const navigate = useNavigate()
  const { save, problem } = useSave()
  const [code, setCode] = useState('')
  const [sentAgain, setSentAgain] = useState(false)

  /** There's no button. It signs you in when the last number's in. */
  function type(typed: string) {
    const numbers = typed.replace(/\D/g, '').slice(0, 6)
    setCode(numbers)
    if (numbers.length < 6) return
    void save(async () => {
      await saveAccount(await signInWith(email, numbers))
      await navigate('/', { replace: true })
    })
  }

  function sendAgain() {
    setCode('')
    setSentAgain(false)
    void save(async () => {
      await askForCode(email)
      setSentAgain(true)
    })
  }

  return (
    <Screen top={<TextLink to="/sign-in">Back</TextLink>}>
      <h1 className="font-display text-hero-long font-extrabold">Type the code</h1>
      <p className="mt-4 mb-6 text-heading">We sent six numbers to {email}. They work for 5&nbsp;minutes.</p>
      <Field label="Six numbers" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={type} autoFocus />
      <p role="alert" className="mt-2 font-bold text-error">
        {problem}
      </p>
      <p role="status">{sentAgain && 'We sent another one. Use the newest.'}</p>
      <TextButton onClick={sendAgain}>Send it again</TextButton>
    </Screen>
  )
}
