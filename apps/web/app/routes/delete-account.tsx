import { useState } from 'react'
import { redirect, useNavigate } from 'react-router'
import { CodeField } from '../account/CodeField'
import { askForCode, deleteAccount, signInWith } from '../account/signIn'
import { MainButton, TextButton, TextLink } from '../parts/buttons'
import { Screen } from '../parts/Screen'
import { clearPhone, readAccount } from '../phone/storage'
import { useSave } from '../phone/useSave'
import type { Route } from './+types/delete-account'

export const meta = () => [{ title: 'Delete your account' }]

export async function clientLoader() {
  const account = await readAccount()
  if (!account) throw redirect('/account')
  return { email: account.email }
}

/** Asks for a new code first, so someone who picks up your phone can't do it. */
export default function DeleteAccount({ loaderData: { email } }: Route.ComponentProps) {
  const navigate = useNavigate()
  const { save, problem } = useSave()
  const [sent, setSent] = useState(false)
  const [code, setCode] = useState('')
  // A code only works once. If deleting goes wrong after that, trying again skips the code.
  const [usedCode, setUsedCode] = useState<string>()

  const sendCode = () =>
    save(async () => {
      await askForCode(email)
      setCode('')
      setSent(true)
    })

  const deleteIt = () =>
    save(async () => {
      if (code !== usedCode) await signInWith(email, code)
      setUsedCode(code)
      await deleteAccount()
      await clearPhone()
      await navigate('/', { replace: true })
    })

  return (
    <Screen
      top={<TextLink to="/account">Back</TextLink>}
      problem={problem}
      action={
        sent ? (
          <MainButton disabled={code.length < 6} onClick={deleteIt}>
            Delete it all
          </MainButton>
        ) : (
          <MainButton onClick={sendCode}>Send me a code</MainButton>
        )
      }
    >
      <h1 className="font-display text-hero-long font-extrabold">Delete your account?</h1>
      <p className="mt-4 text-heading">
        This deletes all your workouts and everything you’ve logged, online and on this phone. You can’t get it back.
      </p>
      {sent ? (
        <div className="mt-6">
          <p className="mb-4">We sent six numbers to {email}, to check it’s you.</p>
          <CodeField value={code} onChange={setCode} />
          <TextButton onClick={sendCode}>Send it again</TextButton>
        </div>
      ) : (
        <p className="mt-4">If you might want it one day, go back and download it first.</p>
      )}
    </Screen>
  )
}
