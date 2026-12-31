import { describe, expect, test } from 'vitest'
import { changeBy, pressKey, type Key } from './numbers'

describe('changeBy', () => {
  test.each([
    { value: 100, step: 2.5, min: 0, expected: 102.5 },
    { value: 60, step: -2.5, min: 0, expected: 57.5 },
    { value: 1, step: -2.5, min: 0, expected: 0 },
    { value: 1, step: -1, min: 1, expected: 1 },
    { value: null, step: 2.5, min: 0, expected: 2.5 },
    { value: 22.7, step: 0.1, min: 0, expected: 22.8 },
  ])('$value and $step is $expected', ({ value, step, min, expected }) => {
    expect(changeBy(value, step, min)).toBe(expected)
  })
})

describe('pressKey', () => {
  const press = (...keys: Key[]) => keys.reduce(pressKey, '')

  test('types a weight', () => {
    expect(press('1', '0', '2', '.', '5')).toBe('102.5')
  })

  test('starts with a 0 when you press the dot first', () => {
    expect(press('.', '5')).toBe('0.5')
  })

  test("doesn't leave a 0 in front", () => {
    expect(press('0', '8')).toBe('8')
  })

  test('takes off the last one', () => {
    expect(press('6', '0', 'delete')).toBe('6')
    expect(press('delete')).toBe('')
  })

  test('ignores a second dot, a fourth digit and a third decimal', () => {
    expect(press('1', '.', '.', '2')).toBe('1.2')
    expect(press('1', '0', '0', '0')).toBe('100')
    expect(press('1', '.', '2', '5', '5')).toBe('1.25')
  })
})
