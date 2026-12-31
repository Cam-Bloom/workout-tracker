import { useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { CodeField } from '../account/CodeField'
import { askForCode, signInWith, type Account } from '../account/signIn'
import { TextButton, TextLink } from '../parts/buttons'
import { Screen } from '../parts/Screen'
import { useSave } from '../phone/useSave'
import { startUsing } from '../sync/sync'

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
  // A ref, so a check that's already running can see what's in the box now.
  const newest = useRef('')
  const [status, setStatus] = useState<string>()

  function change(numbers: string) {
    newest.current = numbers
    setCode(numbers)
  }

  /** If it's wrong but you've fixed it since, this checks the new one. */
  async function checkNewest(): Promise<Account> {
    const checking = newest.current
    try {
      return await signInWith(email, checking)
    } catch (error) {
      const fixed = newest.current.length === 6 && newest.current !== checking
      if (fixed) return checkNewest()
      throw error
    }
  }

  /** There's no button. It signs you in when the last number's in. */
  function type(numbers: string) {
    change(numbers)
    if (numbers.length < 6) return
    void save(async () => {
      const account = await checkNewest()
      setStatus('You’re in. Getting your training.')
      await startUsing(account)
      await navigate('/', { replace: true })
    })
  }

  function sendAgain() {
    change('')
    setStatus(undefined)
    void save(async () => {
      await askForCode(email)
      setStatus('We sent another one. Use the newest.')
    })
  }

  return (
    <Screen top={<TextLink to="/sign-in">Back</TextLink>}>
      <h1 className="font-display text-hero-long font-extrabold">Type the code</h1>
      <p className="mt-4 mb-6 text-heading">We sent six numbers to {email}. They work for 5&nbsp;minutes.</p>
      <CodeField value={code} onChange={type} />
      <p role="alert" className="mt-2 font-bold text-error">
        {problem}
      </p>
      <p role="status">{status}</p>
      <TextButton onClick={sendAgain}>Send it again</TextButton>
    </Screen>
  )
}
