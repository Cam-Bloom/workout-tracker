import { Dialog } from '@base-ui/react/dialog'
import type { ReactNode } from 'react'
import { TextButton } from './buttons'
import { useKeepFocusAfter } from './keepFocus'

type SheetProps = {
  open: boolean
  onClose: () => void
  title: string
  /** A button that stays at the bottom, for when there's a list to scroll. */
  action?: ReactNode
  children: ReactNode
}

/** Comes up from the bottom, over the screen you're on. Tapping outside it closes it. */
export function Sheet({ open, onClose, ...inside }: SheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(nowOpen) => !nowOpen && onClose()}>
      <Dialog.Portal>
        {/* Absolute, not fixed, so it goes under Safari's own bars too. */}
        <Dialog.Backdrop className="absolute inset-0 bg-backdrop" />
        <Dialog.Popup className="fixed inset-x-0 bottom-0 max-h-dvh overflow-y-auto rounded-t-main bg-ground px-screen pt-6 outline-none">
          <Inside onClose={onClose} {...inside} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Inside({ onClose, title, action, children }: Omit<SheetProps, 'open'>) {
  useKeepFocusAfter()
  return (
    <>
      <header className="flex items-start justify-between gap-4 *:last:justify-end">
        <Dialog.Title className="font-display text-title font-extrabold">{title}</Dialog.Title>
        <TextButton onClick={onClose}>Close</TextButton>
      </header>
      <div className="mt-2 flex flex-col gap-2">{children}</div>
      <div className="sticky bottom-0 bg-ground pt-3 pb-bottom">{action}</div>
    </>
  )
}
