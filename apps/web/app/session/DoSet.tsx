import type { NextSet, SetNumbers } from '@workout/rules'
import { getExercise } from '@workout/shared'
import { useState, type ReactNode } from 'react'
import { LogSet } from './LogSet'
import { SetPads, type Typing } from './SetPads'

type DoSetProps = {
  top: ReactNode
  next: NextSet
  numbers: SetNumbers
  onChange: (numbers: SetNumbers) => void
  onLog: () => void
  problem: string | undefined
}

/** The set to do now, and the number pads for it. Give it a key for each set, so the next one starts fresh. */
export function DoSet({ next, numbers, onChange, ...props }: DoSetProps) {
  const exercise = getExercise(next.exercise.exerciseId)
  const needsWeight = exercise.load === 'weight' && numbers.kg === null
  const [typing, setTyping] = useState<Typing>(needsWeight ? 'weight' : null)

  function change(changed: Partial<SetNumbers>) {
    onChange({ ...numbers, ...changed })
    setTyping(null)
  }

  return (
    <>
      <LogSet {...props} next={next} numbers={numbers} typing={typing} onType={setTyping} onChange={change} />
      <SetPads
        exercise={exercise}
        numbers={numbers}
        typing={typing}
        onChange={change}
        onClose={() => setTyping(null)}
      />
    </>
  )
}
