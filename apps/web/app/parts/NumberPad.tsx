import { Dialog } from '@base-ui/react/dialog'
import { useState } from 'react'
import { MainButton, TextButton } from './buttons'
import { useKeepFocusAfter } from './keepFocus'
import { pressKey, type Key } from './numbers'

type NumberPadProps = {
  open: boolean
  /** What you're typing, like "Bench press, kg". */
  title: string
  /** The number it has now. It's there until you press a key. */
  value: number | null
  min: number
  /** Weights can be 62.5. Reps can't. */
  decimals: boolean
  onDone: (value: number) => void
  onClose: () => void
}

/** Fills the screen with number keys that are bigger than the ones on your phone's keyboard. */
export function NumberPad({ open, onClose, ...pad }: NumberPadProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(nowOpen) => !nowOpen && onClose()}>
      <Dialog.Portal>
        <Dialog.Popup className="fixed inset-0 flex flex-col overflow-y-auto bg-ground px-screen pt-top pb-bottom outline-none">
          <Pad {...pad} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

const keys: Key[] = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'delete']

function Pad({ title, value, min, decimals, onDone }: Omit<NumberPadProps, 'open' | 'onClose'>) {
  useKeepFocusAfter()
  const [typed, setTyped] = useState('')
  const number = typed === '' ? value : Number(typed)

  return (
    <>
      <Dialog.Close render={<TextButton />}>Cancel</Dialog.Close>
      <Dialog.Title className="mt-2 text-heading font-bold">{title}</Dialog.Title>
      <p className={`big-number py-5 text-number ${typed === '' ? 'text-dim' : ''}`} aria-live="polite">
        {typed || (value ?? '–')}
      </p>
      <div className="mb-3 grid flex-1 grid-cols-3 gap-2">
        {keys.map((key) => (
          <button
            key={key}
            type="button"
            disabled={key === '.' && !decimals}
            onClick={() => setTyped(pressKey(typed, key))}
            className={`min-h-touch rounded-key bg-key font-bold active:bg-line disabled:invisible ${
              key === 'delete' ? 'text-heading' : 'text-title'
            }`}
          >
            {key === 'delete' ? 'Delete' : key}
          </button>
        ))}
      </div>
      <MainButton disabled={number === null || number < min} onClick={() => number !== null && onDone(number)}>
        Done
      </MainButton>
    </>
  )
}
