const DOUBLE_TAP = 700
/** How far apart two taps can be and still be the same place, in pixels. */
const SAME_PLACE = 40

/**
 * Your first tap can bring something new up under your finger, like a button on the next screen. The second half of a
 * double tap would press that too, and log a set you haven't done, or delete one you have. This ignores it.
 * Tapping the same thing twice still works, like 1 and 1 on the number pad.
 */
export function ignoreDoubleTaps(): () => void {
  let first = { time: -DOUBLE_TAP, x: 0, y: 0, button: null as Element | null, words: '' }

  function onClick(event: MouseEvent) {
    const button = (event.target as Element).closest('button, a, label')
    const tap = { time: event.timeStamp, x: event.clientX, y: event.clientY, button, words: button?.textContent ?? '' }

    const isSecond = tap.time - first.time < DOUBLE_TAP && Math.hypot(tap.x - first.x, tap.y - first.y) < SAME_PLACE
    // React often keeps the same button and changes the words, so "Log set 1" turns into "I've done set 2".
    const isNew = tap.button !== first.button || tap.words !== first.words
    if (isSecond && isNew) {
      event.preventDefault()
      event.stopPropagation()
      return
    }
    first = tap
  }

  // On the window and on the way in, so it runs before anything else hears about the tap.
  window.addEventListener('click', onClick, { capture: true })
  return () => window.removeEventListener('click', onClick, { capture: true })
}
