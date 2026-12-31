import { Field } from '../parts/Field'

type CodeFieldProps = {
  value: string
  /** Only ever gets numbers, and never more than six. */
  onChange: (code: string) => void
}

/** A box for the code we emailed. Phones offer to fill it in for you. */
export function CodeField({ value, onChange }: CodeFieldProps) {
  return (
    <Field
      label="Six numbers"
      inputMode="numeric"
      autoComplete="one-time-code"
      value={value}
      onChange={(typed) => onChange(typed.replace(/\D/g, '').slice(0, 6))}
      autoFocus
    />
  )
}
