import { Button, MainButton } from '../parts/buttons'
import { Sheet } from '../parts/Sheet'

type SkipSheetProps = {
  open: boolean
  name: string
  onSkip: () => void
  onClose: () => void
}

/** Asks first, because "Skip this" is easy to tap by accident. You can go back to it from "See all". */
export function SkipSheet({ open, name, onSkip, onClose }: SkipSheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title={`Skip ${name} today?`}>
      <p>Any sets you’ve done are kept.</p>
      <Button onClick={onClose}>Keep it</Button>
      <MainButton onClick={onSkip}>Skip it</MainButton>
    </Sheet>
  )
}
