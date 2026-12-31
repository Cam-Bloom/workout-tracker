import { exercises } from '@workout/shared'
import { expect, test } from 'vitest'
import { findExercises } from './find'

const names = (typed: string, group?: Parameters<typeof findExercises>[1]) =>
  findExercises(typed, group).map((exercise) => exercise.name)

test('shows everything until you type or pick a filter', () => {
  expect(findExercises('', undefined)).toHaveLength(exercises.length)
  expect(findExercises('  ', undefined)).toHaveLength(exercises.length)
})

test.each(['press up', 'press-up', 'Pressup', 'up press'])('"%s" finds the press-up', (typed) => {
  expect(names(typed)).toContain('Press-up')
})

test('finds by muscle and by kit, with matching names first', () => {
  expect(names('biceps')).toContain('Hammer curl')
  const bench = names('bench')
  expect(bench[0]).toMatch(/bench/i)
  expect(bench).toContain('Hip thrust')
  expect(bench.indexOf('Hip thrust')).toBeGreaterThan(bench.indexOf('Dumbbell bench press'))
})

test('a filter and a search work together', () => {
  expect(names('barbell', 'legs')).toContain('Back squat')
  expect(names('barbell', 'legs')).not.toContain('Bench press')
})

test('finds nothing if any word doesn’t match', () => {
  expect(names('bench zebra')).toEqual([])
})
