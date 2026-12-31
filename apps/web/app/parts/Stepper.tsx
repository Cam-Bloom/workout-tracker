import { changeBy } from './numbers'

type StepperProps = {
  label: string
  value: number
  step: number
  min: number
  max: number
  /** How to write it, if it isn't only a number. */
  words?: string
  onChange: (value: number) => void
}

/** A small number with - and + next to it, for when there are a few in a list. */
export function Stepper({ label, value, step, min, max, words = `${value}`, onChange }: StepperProps) {
  const key = 'size-touch rounded-key bg-key text-heading font-bold active:bg-line disabled:opacity-40'
  const down = changeBy(value, -step, min)
  const up = Math.min(max, changeBy(value, step, min))

  return (
    <div role="group" aria-label={label} className="flex items-center gap-2">
      <span className="flex-1 font-bold">{label}</span>
      <button type="button" aria-label="Less" disabled={down === value} onClick={() => onChange(down)} className={key}>
        −
      </button>
      <span aria-live="polite" className="w-key text-center text-heading font-bold tabular-nums">
        {words}
      </span>
      <button type="button" aria-label="More" disabled={up === value} onClick={() => onChange(up)} className={key}>
        +
      </button>
    </div>
  )
}
