import { Switch } from '@base-ui/react/switch'

type SwitchRowProps = {
  label: string
  on: boolean
  onChange: (on: boolean) => void
}

/** Something you can turn on or off. Tapping anywhere on the row does it. */
export function SwitchRow({ label, on, onChange }: SwitchRowProps) {
  return (
    <label className="flex min-h-touch items-center justify-between gap-4 font-bold">
      {label}
      <Switch.Root
        checked={on}
        onCheckedChange={onChange}
        className="flex w-14 shrink-0 rounded-full border-2 border-ink p-1 data-checked:bg-ink"
      >
        <Switch.Thumb className="size-5 rounded-full bg-ink transition-transform data-checked:translate-x-6 data-checked:bg-ground motion-reduce:transition-none" />
      </Switch.Root>
    </label>
  )
}
