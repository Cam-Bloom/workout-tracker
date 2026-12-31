import { changeBy } from './numbers'

type NumberControlProps = {
  /** What it's counting, like "kg" or "reps". */
  label: string
  value: number | null
  step: number
  min: number
  onChange: (value: number) => void
  /** Called when you tap the number, to open the number pad. */
  onType: () => void
}

/** A big number with + and - next to it. Tap the number to type it instead. */
export function NumberControl({ label, value, step, min, onChange, onType }: NumberControlProps) {
  const text = value === null ? '–' : String(value)
  // Something like 101.25 is too wide at the normal size.
  const size = text.length > 5 ? 'text-next' : 'text-number'

  return (
    <div className="flex flex-1 items-stretch gap-3 py-2">
      <div className="flex flex-1 flex-col justify-center" aria-live="polite">
        <span className="text-heading font-bold">{label}</span>
        <button type="button" onClick={onType} className={`big-number py-1.5 text-left ${size}`}>
          {text}
          <span className="sr-only"> {label}. Tap to type it</span>
        </button>
      </div>
      <div className="flex w-key flex-col gap-2">
        <StepKey sign="+" step={step} label={label} onClick={() => onChange(changeBy(value, step, min))} />
        <StepKey sign="−" step={step} label={label} onClick={() => onChange(changeBy(value, -step, min))} />
      </div>
    </div>
  )
}

type StepKeyProps = { sign: '+' | '−'; step: number; label: string; onClick: () => void }

function StepKey({ sign, step, label, onClick }: StepKeyProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-touch flex-1 rounded-key bg-key text-heading font-bold active:bg-line"
    >
      {sign}
      {step}
      <span className="sr-only"> {label}</span>
    </button>
  )
}
