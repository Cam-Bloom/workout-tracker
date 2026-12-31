type ChipProps = {
  on: boolean
  onClick: () => void
  children: string
}

/** A filter. It's black when it's on, and tapping it again turns it off. */
export function Chip({ on, onClick, children }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`min-h-touch flex-1 rounded-key border-2 border-ink px-2 font-bold ${on ? 'bg-ink text-ground' : ''}`}
    >
      {children}
    </button>
  )
}
