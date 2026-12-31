import type { ReactNode } from 'react'
import { Link } from 'react-router'

type RowProps = {
  title: string
  detail?: ReactNode
  /** A few words on the right, like a weight or a date. */
  right?: ReactNode
  /** Where tapping it goes. Without this it's only for reading. */
  to?: string
}

/** Goes inside a <ul>. */
export function Row({ to, ...words }: RowProps) {
  const layout = 'flex min-h-touch items-center justify-between gap-4 py-3'
  return (
    <li className="border-b border-line">
      {to ? (
        <Link to={to} className={layout}>
          <Words {...words} />
        </Link>
      ) : (
        <div className={layout}>
          <Words {...words} />
        </div>
      )}
    </li>
  )
}

function Words({ title, detail, right }: Omit<RowProps, 'to'>) {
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
