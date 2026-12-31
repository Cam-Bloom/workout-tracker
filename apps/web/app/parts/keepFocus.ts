import { useEffect } from 'react'

/**
 * The button you pressed might be gone, because the screen's changed or a sheet's closed. A keyboard or screen reader
 * would start again from the top of the page. This starts them at the screen you're on instead.
 */
export function keepFocus() {
  // A moment later, because Base UI might still be going back to the button that opened the sheet.
  requestAnimationFrame(() => {
    if (document.activeElement === document.body) document.querySelector('main')?.focus({ preventScroll: true })
  })
}

/** Goes in what's inside a sheet, not next to it. The sheet's still there for a moment after you close it. */
export function useKeepFocusAfter() {
  useEffect(() => keepFocus, [])
}
