/** Adds a step, or takes one off if it's negative. It never goes below `min`. */
export function changeBy(value: number | null, step: number, min: number): number {
  const next = (value ?? 0) + step
  // Computers make 22.7 + 0.1 come out as 22.800000000000001, so round to the nearest 0.01.
  return Math.max(min, Math.round(next * 100) / 100)
}

export type Key = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'delete'

/** What the number pad shows after you press a key. */
export function pressKey(typed: string, key: Key): string {
  if (key === 'delete') return typed.slice(0, -1)

  const next = key === '.' && typed === '' ? '0.' : typed === '0' && key !== '.' ? key : typed + key
  // Up to 999.99. Anything else is a slip, so the key does nothing.
  return /^\d{1,3}(\.\d{0,2})?$/.test(next) ? next : typed
}
