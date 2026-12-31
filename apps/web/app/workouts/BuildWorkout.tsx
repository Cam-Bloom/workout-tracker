import { newLines, saveEdits, throwAway } from '@workout/rules'
import type { Session, Workout } from '@workout/shared'
import { useRef, useState } from 'react'
import { useBeforeUnload, useNavigate } from 'react-router'
import { PickExercise } from '../exercises/PickExercise'
import { useLeaving } from '../exercises/useLeaving'
import { Button, MainButton, TextLink } from '../parts/buttons'
import { Field } from '../parts/Field'
import { Screen } from '../parts/Screen'
import { Sheet } from '../parts/Sheet'
import { rightNow } from '../phone/moment'
import { changeWorkout, saveWorkouts } from '../phone/storage'
import { useSave } from '../phone/useSave'
import { Lines } from './Lines'
import { LineSheet } from './LineSheet'

type BuildWorkoutProps = {
  /** What's saved now, or an empty one if it's new. */
  workout: Workout
  isNew: boolean
  sessions: Session[]
}

/** Building a workout, or changing one. Nothing's saved until you press Save. */
export function BuildWorkout({ workout: saved, isNew, sessions }: BuildWorkoutProps) {
  // Stays as it was when you opened it, even if a newer one comes from your account. That's how it knows what you changed.
  const [workout] = useState(saved)
  const [name, setName] = useState(workout.name)
  const [exercises, setExercises] = useState(workout.exercises)
  const [open, setOpen] = useState<'pick' | 'delete'>()
  const [changing, setChanging] = useState<string>()
  const line = exercises.find(({ id }) => id === changing)
  const { save, problem } = useSave()
  const navigate = useNavigate()

  const changed = name !== workout.name || exercises !== workout.exercises
  const isSaved = useRef(false)
  const { asking, stay, leave } = useLeaving({
    listOpen: open === 'pick',
    closeList: () => setOpen(undefined),
    unsaved: () => changed && !isSaved.current,
  })
  // For a reload. The browser asks in its own words.
  useBeforeUnload((event) => {
    if (changed) event.preventDefault()
  })

  /** `replace` takes this page out of the way, so going back later doesn't bring you to it. */
  const saveAndGo = (work: () => Promise<unknown>, to: string) =>
    save(async () => {
      await work()
      isSaved.current = true
      await navigate(to, { replace: true })
    })

  function saveWorkout() {
    const edited = { name: name.trim(), exercises }
    const work = isNew
      ? () => saveWorkouts([saveEdits(workout, workout, edited, rightNow().now)])
      : () => changeWorkout(workout.id, (latest, { now }) => saveEdits(latest, workout, edited, now))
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
      <Lines lines={exercises} onChange={setExercises} onOpen={(opened) => setChanging(opened.id)} />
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
      <Sheet open={asking} onClose={stay} title="Leave without saving?">
        <p className="mb-2">You’ll lose what you’ve changed.</p>
        <Button onClick={leave}>Leave</Button>
      </Sheet>
    </Screen>
  )
}
