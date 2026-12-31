import type { Workout } from '@workout/shared'
import type { Moment } from './session.ts'

/** A made-up workout: 2 sets of bench press, then 1 plank. */
export const upperBody: Workout = {
  id: 'upper-body',
  name: 'Upper body',
  position: 0,
  fromPlan: null,
  updatedAt: '2027-01-01T09:00:00.000Z',
  deletedAt: null,
  exercises: [
    { id: 'line-1', exerciseId: 'bench-press', sets: 2, min: 5, max: 8, restSeconds: 150 },
    { id: 'line-2', exerciseId: 'plank', sets: 1, min: 30, max: 45, restSeconds: 45 },
  ],
}

let lastId = 0

/** moment('18:30') is that time on 4 January 2027, with a new ID each time it's asked for one. */
export function moment(time: string, day = '2027-01-04'): Moment {
  return { now: `${day}T${time}:00.000Z`, newId: () => `id-${++lastId}` }
}
