import type { Session } from '@workout/shared'
import { expect, test } from 'vitest'
import { finishSession, logSet, startSession } from './session.ts'
import { moment, upperBody } from './testData.ts'
import { byWeek, weekOf } from './weeks.ts'

// These use the computer's own clock, so they work in any time zone. Months start at 0, so this is January 2027.
const january = (day: number, hour = 18) => new Date(2027, 0, day, hour).toISOString()

function trained(day: number, hour?: number): Session {
  const now = january(day, hour)
  const session = startSession(upperBody, { ...moment('18:00'), now })
  const set = { kg: 60, amount: 8 }
  return finishSession(logSet(session, session.exercises[0]?.id ?? '', { target: set, done: set }, { ...moment('18:00'), now }), now)
}

test('a week starts on Monday, on your phone’s clock', () => {
  expect(weekOf(january(4, 0))).toBe(january(4, 0))
  expect(weekOf(january(10, 23))).toBe(january(4, 0))
  expect(weekOf(january(11, 0))).toBe(january(11, 0))
  expect(weekOf(january(1))).toBe(new Date(2026, 11, 28).toISOString())
})

test('puts workouts into weeks, newest first', () => {
  const weeks = byWeek([trained(5), trained(12), trained(3), trained(7)])
  expect(weeks.map(({ week, sessions }) => [week, sessions.map((session) => session.startedAt)])).toEqual([
    [january(11, 0), [january(12)]],
    [january(4, 0), [january(7), january(5)]],
    [new Date(2026, 11, 28).toISOString(), [january(3)]],
  ])
})

test('leaves out workouts you haven’t finished', () => {
  expect(byWeek([startSession(upperBody, moment('18:00'))])).toEqual([])
})
