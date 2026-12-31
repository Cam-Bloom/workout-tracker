import { useRevalidator } from 'react-router'
import { MainButton, MainLink, TextLink } from '../parts/buttons'
import { Row } from '../parts/Row'
import { Screen } from '../parts/Screen'
import { readUnsent, type Unsent } from '../phone/storage'
import { Problem, useSave } from '../phone/useSave'
import { sendWhatsNew } from '../sync/keepSending'
import { accountState } from '../sync/state'
import { shortDay } from '../words'
import type { Route } from './+types/not-sent'

export const meta = () => [{ title: 'Not saved online yet' }]

export async function clientLoader() {
  return { unsent: await readUnsent() }
}

/** What's only on this phone, and what to do about it. */
export default function NotSent({ loaderData: { unsent } }: Route.ComponentProps) {
  const { revalidate } = useRevalidator()
  const { save, problem } = useSave()

  const tryAgain = () =>
    save(async () => {
      await sendWhatsNew()
      await revalidate()
      const { signedOut, waiting } = accountState()
      if (signedOut) throw new Problem('You’ve been signed out. Go back, and sign in again.')
      if (waiting) throw new Problem('It’s not going through. Try again when you’ve got more signal.')
    })

  if (unsent.length === 0) {
    return (
      <Screen action={<MainLink to="/">Done</MainLink>}>
        <h1 className="font-display text-hero-long font-extrabold">Everything’s saved online</h1>
      </Screen>
    )
  }

  return (
    <Screen
      top={<TextLink to="/">Back</TextLink>}
      problem={problem}
      action={<MainButton onClick={tryAgain}>Try again</MainButton>}
    >
      <h1 className="font-display text-hero-long font-extrabold">Not saved online yet</h1>
      <p className="mt-4 mb-6 text-heading">
        This is safe on your phone, and it’ll send by itself. Don’t sign out until it has, or you’ll lose it.
      </p>
      <ul className="border-t-3">
        {unsent.map(({ id, record }) => (
          <Row key={id} title={'name' in record ? record.name : 'Your settings'} detail={whatItIs(record)} />
        ))}
      </ul>
    </Screen>
  )
}

function whatItIs(record: Unsent['record']): string {
  if (!('name' in record)) return 'What you changed on the account page'
  if (record.deletedAt !== null) return 'You deleted this'
  return 'startedAt' in record ? `What you did on ${shortDay(record.startedAt)}` : 'A workout you made or changed'
}
