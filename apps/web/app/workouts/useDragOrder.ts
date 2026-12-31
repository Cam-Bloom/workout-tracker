import { useRef, useState, type PointerEvent } from 'react'

/**
 * Drag things in a list into order. Put `list` on the <ul>, and `startDrag` on a handle in each row.
 * The rows really move as you go past them, so where it is when you let go is where it stays.
 */
export function useDragOrder(onMove: (from: number, to: number) => void) {
  const [dragging, setDragging] = useState<number>()
  const ul = useRef<HTMLUListElement>(null)

  function startDrag(index: number, event: PointerEvent) {
    // The list gets every move from now on. The handle can't, because it moves about in the page.
    ul.current?.setPointerCapture(event.pointerId)
    setDragging(index)
  }

  function drag(event: PointerEvent) {
    if (dragging === undefined || !ul.current) return
    const to = placeAt(event.clientY, dragging, [...ul.current.children])
    if (to === dragging) return
    onMove(dragging, to)
    setDragging(to)
  }

  const stop = () => setDragging(undefined)
  const list = { ref: ul, onPointerMove: drag, onPointerUp: stop, onPointerCancel: stop }
  return { list, dragging, startDrag }
}

/** You have to get past the middle of a row to swap with it. Otherwise a tall one would jump back and forth. */
function placeAt(y: number, from: number, rows: Element[]): number {
  const middles = rows.map((row) => row.getBoundingClientRect()).map(({ top, height }) => top + height / 2)
  const below = middles.findLastIndex((middle, index) => index > from && y > middle)
  if (below !== -1) return below
  const above = middles.findIndex((middle, index) => index < from && y < middle)
  return above === -1 ? from : above
}
