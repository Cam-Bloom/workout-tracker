import type { ReactNode } from 'react'
import { Link } from 'react-router'

type RowProps = {
  title: string
  detail?: ReactNode
  /** A few words on the right, like a weight or a date. */
  right?: ReactNode
  /** Where tapping it goes. Without this or `onClick`, it's only for reading. */
  to?: string
  onClick?: (() => void) | undefined
  /** Something on the left to drag it by. `lifted` is while you're dragging it. */
  handle?: ReactNode
  lifted?: boolean
}

/** Goes inside a <ul>. */
export function Row({ to, onClick, handle, lifted, ...words }: RowProps) {
  const layout = 'flex w-full min-h-touch items-center justify-between gap-4 py-3 text-left'
  return (
    <li className={`flex border-b border-line ${lifted ? 'bg-key' : ''}`}>
      {handle}
      {to ? (
        <Link to={to} className={layout}>
          <Words {...words} />
        </Link>
      ) : onClick ? (
        <button type="button" onClick={onClick} className={layout}>
          <Words {...words} />
        </button>
      ) : (
        <div className={layout}>
          <Words {...words} />
        </div>
      )}
    </li>
  )
}

function Words({ title, detail, right }: Pick<RowProps, 'title' | 'detail' | 'right'>) {
  return (
    <>
      <span className="min-w-0">
        <span className="block text-heading font-bold">{title}</span>
        {detail && <span className="block text-dim">{detail}</span>}
      </span>
      {right && <span className="shrink-0 text-dim">{right}</span>}
    </>
  )
}
