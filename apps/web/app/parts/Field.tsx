import type { ComponentProps } from 'react'

type FieldProps = Omit<ComponentProps<'input'>, 'className' | 'onChange' | 'placeholder'> & {
  /** What to type. It shows in the box until you do. */
  label: string
  onChange: (typed: string) => void
}

/** A box to type in. */
export function Field({ label, onChange, ...input }: FieldProps) {
  return (
    <input
      aria-label={label}
      placeholder={label}
      autoComplete="off"
      onChange={(event) => onChange(event.target.value)}
      className="min-h-touch w-full appearance-none rounded-key border-2 border-ink bg-ground px-3 text-ink placeholder:text-dim"
      {...input}
    />
  )
}
