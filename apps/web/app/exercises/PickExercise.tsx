import { Dialog } from '@base-ui/react/dialog'
import { useState } from 'react'
import { TextButton } from '../parts/buttons'
import { Chip } from '../parts/Chip'
import { Field } from '../parts/Field'
import { Row } from '../parts/Row'
import { kitInWords } from '../words'
import { findExercises, type Group } from './find'

type PickExerciseProps = {
  open: boolean
  title: string
  /** Ones already in the workout. You can see them, but not pick them again. */
  taken: string[]
  onPick: (exerciseId: string) => void
  onClose: () => void
}

/** The whole exercise list, over the screen you're on. */
export function PickExercise({ open, onClose, ...list }: PickExerciseProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(nowOpen) => !nowOpen && onClose()}>
      <Dialog.Portal>
        <Dialog.Popup className="fixed inset-0 overflow-y-auto bg-ground px-screen pt-top pb-bottom outline-none">
          <List {...list} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

const groups: Record<Group, string> = { legs: 'Legs', push: 'Push', pull: 'Pull', fast: 'Fast', core: 'Core' }

/** Separate from PickExercise, so your search is gone the next time you open it. */
function List({ title, taken, onPick }: Omit<PickExerciseProps, 'open' | 'onClose'>) {
  const [typed, setTyped] = useState('')
  const [group, setGroup] = useState<Group>()
  const found = findExercises(typed, group)

  return (
    <>
      <Dialog.Close render={<TextButton />}>Cancel</Dialog.Close>
      <Dialog.Title className="mt-2 mb-4 font-display text-title font-extrabold">{title}</Dialog.Title>
      <Field type="search" label="Name, muscle or kit" value={typed} onChange={setTyped} />
      <div className="mt-2 mb-4 flex gap-2">
        {(Object.keys(groups) as Group[]).map((id) => (
          <Chip key={id} on={id === group} onClick={() => setGroup(id === group ? undefined : id)}>
            {groups[id]}
          </Chip>
        ))}
      </div>
      <ul className="border-t-2 border-ink">
        {found.map(({ id, ...exercise }) => (
          <Row
            key={id}
            title={exercise.name}
            detail={kitInWords(exercise)}
            right={taken.includes(id) ? 'Already in' : exercise.main}
            onClick={taken.includes(id) ? undefined : () => onPick(id)}
          />
        ))}
      </ul>
      {found.length === 0 && <p className="mt-4">Nothing like that. Try fewer words, or turn off the filter.</p>}
    </>
  )
}
