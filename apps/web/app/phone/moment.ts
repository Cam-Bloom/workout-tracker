import type { Moment } from '@workout/rules'
import { v7 as newId } from 'uuid'

/** The time now, and a way to make IDs. Version 7 IDs start with the time, so they sort in the order they were made. */
export function rightNow(): Moment {
  return { now: new Date().toISOString(), newId: () => newId() }
}

/**
 * The same, but always after `last`, even if your phone's clock has gone back.
 * Times decide which set was your last one, and later which phone has the newest copy.
 */
export function momentAfter(last: string): Moment {
  const time = Math.max(Date.now(), Date.parse(last) + 1)
  return { ...rightNow(), now: new Date(time).toISOString() }
}
