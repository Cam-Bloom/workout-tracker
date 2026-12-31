import { Dialog } from '@base-ui/react/dialog'
import type { ReactNode } from 'react'

type SheetProps = {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}

/** Comes up from the bottom, over the screen you're on. Tapping outside it closes it. */
export function Sheet({ open, onClose, title, children }: SheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(nowOpen) => !nowOpen && onClose()}>
      <Dialog.Portal>
        {/* Absolute, not fixed, so it goes under Safari's own bars too. */}
        <Dialog.Backdrop className="absolute inset-0 bg-backdrop" />
        <Dialog.Popup className="fixed inset-x-0 bottom-0 max-h-dvh overflow-y-auto rounded-t-main bg-ground px-screen pt-6 pb-bottom outline-none">
          <Dialog.Title className="font-display text-title font-extrabold">{title}</Dialog.Title>
          <div className="mt-4 flex flex-col gap-2">{children}</div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
