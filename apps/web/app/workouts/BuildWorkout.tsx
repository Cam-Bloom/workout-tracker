import { newLines, throwAway } from '@workout/rules'
import { getExercise, type Session, type Workout } from '@workout/shared'
import { useRef, useState } from 'react'
import { useBlocker, useNavigate } from 'react-router'
import { PickExercise } from '../exercises/PickExercise'
import { Button, MainButton, TextLink } from '../parts/buttons'
import { Field } from '../parts/Field'
import { Row } from '../parts/Row'
import { Screen } from '../parts/Screen'
import { Sheet } from '../parts/Sheet'
import { rightNow } from '../phone/moment'
import { changeWorkout, saveWorkouts } from '../phone/storage'
import { useSave } from '../phone/useSave'
import { setsAndReps } from '../words'
import { LineSheet } from './LineSheet'

type BuildWorkoutProps = {
  /** What's saved now, or an empty one if it's new. */
  workout: Workout
  isNew: boolean
  sessions: Session[]
}

/** Building a workout, or changing one. Nothing's saved until you press Save. */
export function BuildWorkout({ workout, isNew, sessions }: BuildWorkoutProps) {
  const [name, setName] = useState(workout.name)
  const [exercises, setExercises] = useState(workout.exercises)
  const [open, setOpen] = useState<'pick' | 'delete'>()
  const [changing, setChanging] = useState<string>()
  const line = exercises.find(({ id }) => id === changing)
  const { save, problem } = useSave()
  const navigate = useNavigate()

  const changed = name !== workout.name || exercises !== workout.exercises
  const saved = useRef(false)
  const leaving = useBlocker(() => changed && !saved.current)

  /** `replace` takes this page out of the way, so going back later doesn't bring you to it. */
  const saveAndGo = (work: () => Promise<unknown>, to: string) =>
    save(async () => {
      await work()
      saved.current = true
      await navigate(to, { replace: true })
    })

  function saveWorkout() {
    const words = { name: name.trim(), exercises }
    const work = isNew
      ? () => saveWorkouts([{ ...workout, ...words, updatedAt: rightNow().now }])
      : () => changeWorkout(workout.id, (latest, { now }) => ({ ...latest, ...words, updatedAt: now }))
    void saveAndGo(work, `/workouts/${workout.id}`)
  }

  function remove() {
    setOpen(undefined)
    void saveAndGo(() => changeWorkout(workout.id, (latest, { now }) => throwAway(latest, now)), '/')
  }

  return (
    <Screen
      top={<TextLink to={isNew ? '/' : `/workouts/${workout.id}`}>Cancel</TextLink>}
      problem={problem}
      action={
        <MainButton onClick={saveWorkout} disabled={name.trim() === '' || exercises.length === 0}>
          Save
        </MainButton>
      }
    >
      <h1 className="mb-4 font-display text-title font-extrabold">{isNew ? 'New workout' : 'Change this workout'}</h1>
      <Field label="Name, like Upper body" value={name} onChange={setName} maxLength={40} />
      <ul className="mt-6 mb-4 border-t-3">
        {exercises.map((line) => (
          <Row
            key={line.id}
            title={getExercise(line.exerciseId).name}
            detail={setsAndReps(line)}
            right="Change"
            onClick={() => setChanging(line.id)}
          />
        ))}
      </ul>
      <div className="flex flex-col gap-2">
        <Button onClick={() => setOpen('pick')}>Add exercises</Button>
        {!isNew && <Button onClick={() => setOpen('delete')}>Delete this workout</Button>}
      </div>

      {line && (
        <LineSheet
          line={line}
          onChange={(changed) => setExercises(exercises.map((other) => (other === line ? changed : other)))}
          onRemove={() => setExercises(exercises.filter((other) => other !== line))}
          onClose={() => setChanging(undefined)}
        />
      )}
      <PickExercise
        many
        open={open === 'pick'}
        title="Add exercises"
        taken={exercises.map((line) => line.exerciseId)}
        onPick={(ids) => {
          setExercises([...exercises, ...newLines(ids, sessions, rightNow())])
          setOpen(undefined)
        }}
        onClose={() => setOpen(undefined)}
      />
      <Sheet open={open === 'delete'} onClose={() => setOpen(undefined)} title={`Delete ${workout.name}?`}>
        <p className="mb-2">What you’ve already done stays in your history.</p>
        <Button onClick={remove}>Delete it</Button>
      </Sheet>
      <Sheet open={leaving.state === 'blocked'} onClose={() => leaving.reset?.()} title="Leave without saving?">
        <p className="mb-2">You’ll lose what you’ve changed.</p>
        <Button onClick={() => leaving.proceed?.()}>Leave</Button>
      </Sheet>
    </Screen>
  )
}
