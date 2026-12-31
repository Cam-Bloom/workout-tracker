import { redirect } from 'react-router'
import { whoIsSignedIn } from '../account/signIn'
import { saveAccount } from '../phone/storage'

/** Where Google sends you back to. There's nothing to see: it remembers who you are, then goes home. */
export async function clientLoader() {
  const account = await whoIsSignedIn().catch(() => undefined)
  if (!account) throw redirect('/sign-in?error=google')
  await saveAccount(account)
  throw redirect('/')
}

export default function SignedIn() {
  return null
}
