import type { ComponentProps } from 'react'
import { Link } from 'react-router'

type ButtonProps = Omit<ComponentProps<'button'>, 'className'>
type LinkProps = Omit<ComponentProps<typeof Link>, 'className'>

const pressed =
  'transition-transform duration-100 active:scale-98 disabled:opacity-40 motion-reduce:transition-none'

const main = `flex min-h-main w-full items-center justify-center rounded-main bg-ink px-4 text-center font-display text-action font-extrabold text-ground ${pressed}`

/** The one big button on a screen. Put it in Screen's `action`. */
export function MainButton(props: ButtonProps) {
  return <button type="button" className={main} {...props} />
}

/** Looks the same as MainButton, but goes to another screen. */
export function MainLink(props: LinkProps) {
  return <Link className={main} {...props} />
}

/** Any other button. */
export function Button(props: ButtonProps) {
  return (
    <button
      type="button"
      className={`min-h-touch w-full rounded-key bg-key px-4 py-3 font-bold text-ink ${pressed}`}
      {...props}
    />
  )
}

const words = 'flex min-h-touch min-w-touch shrink-0 items-center font-bold underline'

/** A quiet one that's only words, like Undo. It's still big enough to tap. */
export function TextButton(props: ButtonProps) {
  return <button type="button" className={words} {...props} />
}

/** Looks the same as TextButton, but goes to another screen. */
export function TextLink(props: LinkProps) {
  return <Link className={words} {...props} />
}
