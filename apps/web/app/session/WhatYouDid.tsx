import { getExercise, type Session } from '@workout/shared'
import { Row } from '../parts/Row'
import { setsInWords } from '../words'

/** Every set you logged in a workout, by exercise. */
export function WhatYouDid({ session }: { session: Session }) {
  const done = session.exercises.filter((line) => line.logged.length > 0)
  return (
    <ul className="mt-6 border-t-3">
      {done.map((line) => {
        const exercise = getExercise(line.exerciseId)
        return <Row key={line.id} title={exercise.name} detail={setsInWords(exercise, line.logged)} />
      })}
    </ul>
  )
}
