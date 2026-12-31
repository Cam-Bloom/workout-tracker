import { redirect } from 'react-router'
import { whoIsSignedIn } from '../account/signIn'
import { startUsing } from '../sync/sync'

/** Where Google sends you back to. There's nothing to see: it remembers who you are, then goes home. */
export async function clientLoader() {
  const account = await whoIsSignedIn().catch(() => undefined)
  if (!account) throw redirect('/sign-in?error=google')
  await startUsing(account).catch(() => {
    throw redirect('/sign-in?error=other')
  })
  throw redirect('/')
}

export default function SignedIn() {
  return null
}
