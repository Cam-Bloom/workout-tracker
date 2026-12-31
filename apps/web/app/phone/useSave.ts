import { useRef, useState } from 'react'

/** An error with words that make sense to whoever's using the app. */
export class Problem extends Error {}

/**
 * Use this for anything a button saves or sends. While one's running, more taps do nothing,
 * so a double tap can't do it twice. If it fails, `problem` says so and the button works again.
 *
 * With `inTurn`, the next one waits for the one before. That's for when each save is a different change.
 */
export function useSave({ inTurn = false } = {}) {
  // A ref, not state, because a second tap can come before React has drawn the screen again.
  const saving = useRef<Promise<void>>(undefined)
  const [problem, setProblem] = useState<string>()

  async function save(work: () => Promise<void>) {
    if (saving.current && !inTurn) return
    // Not while another one's saving. If that goes wrong, you need to see it.
    if (!saving.current) setProblem(undefined)
    const thisOne = saving.current ? saving.current.then(() => run(work)) : run(work)
    saving.current = thisOne
    await thisOne
    // Unless another one's waiting.
    if (saving.current === thisOne) saving.current = undefined
  }

  async function run(work: () => Promise<void>) {
    try {
      await work()
    } catch (error) {
      console.error(error)
      setProblem(error instanceof Problem ? error.message : 'That didn’t save. Try again.')
    }
  }

  return { save, problem }
}
