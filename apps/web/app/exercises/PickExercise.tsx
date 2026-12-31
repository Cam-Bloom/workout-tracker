import { Dialog } from '@base-ui/react/dialog'
import { useState } from 'react'
import { MainButton, TextButton } from '../parts/buttons'
import { Chip } from '../parts/Chip'
import { Field } from '../parts/Field'
import { useKeepFocusAfter } from '../parts/keepFocus'
import { Row } from '../parts/Row'
import { count, kitInWords } from '../words'
import { findExercises, type Group } from './find'

type PickExerciseProps = {
  open: boolean
  title: string
  /** Ones already in the workout. You can see them, but not pick them again. */
  taken: string[]
  /** Lets you pick more than one, then adds them together. */
  many?: boolean
  onPick: (exerciseIds: string[]) => void
  onClose: () => void
}

/** The whole exercise list, over the screen you're on. */
export function PickExercise({ open, onClose, ...list }: PickExerciseProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(nowOpen) => !nowOpen && onClose()}>
      <Dialog.Portal>
        <Dialog.Popup className="fixed inset-0 overflow-y-auto bg-ground px-screen pt-top outline-none">
          <List {...list} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

const groups: Record<Group, string> = { legs: 'Legs', push: 'Push', pull: 'Pull', fast: 'Fast', core: 'Core' }

/** Separate from PickExercise, so your search is gone the next time you open it. */
function List({ title, taken, many, onPick }: Omit<PickExerciseProps, 'open' | 'onClose'>) {
  useKeepFocusAfter()
  const [typed, setTyped] = useState('')
  const [group, setGroup] = useState<Group>()
  const [picked, setPicked] = useState<string[]>([])
  const found = findExercises(typed, group)

  function pick(id: string) {
    if (!many) return onPick([id])
    setPicked(picked.includes(id) ? picked.filter((other) => other !== id) : [...picked, id])
  }

  return (
    <div className="flex min-h-full flex-col items-start">
      <Dialog.Close render={<TextButton />}>Cancel</Dialog.Close>
      <Dialog.Title className="mt-2 mb-4 font-display text-title font-extrabold">{title}</Dialog.Title>
      <Field type="search" label="Name, muscle or kit" value={typed} onChange={setTyped} />
      <div className="mt-2 mb-4 flex flex-wrap gap-2 self-stretch">
        {(Object.keys(groups) as Group[]).map((id) => (
          <Chip key={id} on={id === group} onClick={() => setGroup(id === group ? undefined : id)}>
            {groups[id]}
          </Chip>
        ))}
      </div>
      <ul className="flex-1 self-stretch border-t-2 border-ink pb-bottom">
        {found.map(({ id, ...exercise }) => (
          <Row
            key={id}
            title={exercise.name}
            detail={kitInWords(exercise)}
            right={picked.includes(id) ? <b className="text-ink">Added</b> : taken.includes(id) ? 'Already in' : exercise.main}
            onClick={taken.includes(id) ? undefined : () => pick(id)}
          />
        ))}
        {found.length === 0 && <li className="mt-4">Nothing like that. Try fewer words, or turn off the filter.</li>}
      </ul>
      {picked.length > 0 && (
        <div className="sticky bottom-0 self-stretch bg-ground pt-3 pb-bottom">
          <MainButton onClick={() => onPick(picked)}>{`Add ${count(picked.length, 'exercise')}`}</MainButton>
        </div>
      )}
    </div>
  )
}
