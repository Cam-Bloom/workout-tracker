import type { ComponentProps } from 'react'

type ButtonProps = Omit<ComponentProps<'button'>, 'className'>

const pressed =
  'transition-transform duration-100 active:scale-98 disabled:opacity-40 motion-reduce:transition-none'

/** The one big button on a screen. Put it in Screen's `action`. */
export function MainButton(props: ButtonProps) {
  return (
    <button
      type="button"
      className={`min-h-main w-full rounded-main bg-ink px-4 font-display text-action font-extrabold text-ground ${pressed}`}
      {...props}
    />
  )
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

/** A quiet one that's only words, like Undo. It's still big enough to tap. */
export function TextButton(props: ButtonProps) {
  return <button type="button" className="min-h-touch min-w-touch text-left font-bold underline" {...props} />
}
