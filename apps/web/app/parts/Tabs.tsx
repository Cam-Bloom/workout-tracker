import { NavLink } from 'react-router'

const tabs = [
  { to: '/', name: 'Workouts' },
  { to: '/history', name: 'History' },
]

/** The two main screens. The one you're on is the page's title. */
export function Tabs() {
  return (
    <nav className="mb-4 flex flex-wrap gap-x-6 font-display text-title font-extrabold">
      {tabs.map(({ to, name }) => (
        <NavLink key={to} to={to} end className="flex min-h-touch items-center text-dim aria-[current=page]:text-ink">
          {({ isActive }) => (isActive ? <h1>{name}</h1> : name)}
        </NavLink>
      ))}
    </nav>
  )
}
