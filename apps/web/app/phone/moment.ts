import type { Moment } from '@workout/rules'
import { v7 as newId } from 'uuid'

/** The time now, and a way to make IDs. Version 7 IDs start with the time, so they sort in the order they were made. */
export function rightNow(): Moment {
  return { now: new Date().toISOString(), newId: () => newId() }
}
