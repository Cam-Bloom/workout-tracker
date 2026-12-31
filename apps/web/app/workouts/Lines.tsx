import { moveLine } from '@workout/rules'
import { getExercise, type WorkoutExercise } from '@workout/shared'
import type { KeyboardEvent } from 'react'
import { Row } from '../parts/Row'
import { setsAndReps } from '../words'
import { useDragOrder } from './useDragOrder'

type LinesProps = {
  lines: WorkoutExercise[]
  onChange: (lines: WorkoutExercise[]) => void
  onOpen: (line: WorkoutExercise) => void
}

/** The exercises in a workout you're building. Drag one by its handle to move it. */
export function Lines({ lines, onChange, onOpen }: LinesProps) {
  const move = (from: number, to: number) => onChange(moveLine(lines, from, to))
  const { list, dragging, startDrag } = useDragOrder(move)

  function moveWithKeys(index: number, event: KeyboardEvent) {
    const by = { ArrowUp: -1, ArrowDown: 1 }[event.key]
    if (!by) return
    event.preventDefault()
    move(index, index + by)
  }

  return (
    <ul {...list} className="mt-6 mb-4 border-t-3">
      {lines.map((line, index) => {
        const { name } = getExercise(line.exerciseId)
        return (
          <Row
            key={line.id}
            title={name}
            detail={setsAndReps(line)}
            right="Change"
            onClick={() => onOpen(line)}
            lifted={index === dragging}
            handle={
              <button
                type="button"
                aria-label={`Move ${name}. Use the up and down keys`}
                onPointerDown={(event) => startDrag(index, event)}
                onKeyDown={(event) => moveWithKeys(index, event)}
                className="flex w-touch shrink-0 cursor-grab touch-none items-center"
              >
                <Grip />
              </button>
            }
          />
        )
      })}
    </ul>
  )
}

function Grip() {
  return (
    <svg aria-hidden viewBox="0 0 20 14" className="w-5 fill-none stroke-current stroke-2">
      <path d="M0 2h20M0 7h20M0 12h20" />
    </svg>
  )
}
