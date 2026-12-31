import { useRef, useState } from 'react'

/**
 * Use this for anything a button saves. While one save is running, more taps do nothing,
 * so a double tap can't save it twice. If it fails, `problem` says so and the button works again.
 */
export function useSave() {
  // A ref, not state, because a second tap can come before React has drawn the screen again.
  const saving = useRef(false)
  const [problem, setProblem] = useState<string>()

  async function save(work: () => Promise<void>) {
    if (saving.current) return
    saving.current = true
    setProblem(undefined)
    try {
      await work()
    } catch (error) {
      console.error(error)
      setProblem('That didn’t save. Try again.')
    } finally {
      saving.current = false
    }
  }

  return { save, problem }
}
