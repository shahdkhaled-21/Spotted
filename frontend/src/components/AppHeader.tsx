import { Link, NavLink } from 'react-router-dom'

// Navigation links. The Saved link will need a login later (handoff doc, section 5.1).
const LINKS = [
  { to: '/', label: 'Explore' },
  { to: '/compare', label: 'Compare' },
  { to: '/saved', label: 'Saved' },
  { to: '/login', label: 'Log in' },
]

export default function AppHeader() {
  return (
    <header className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-2">
      <Link to="/" className="text-xl font-bold text-green-800">
        Spotted
      </Link>
      <nav aria-label="Main">
        <ul className="flex gap-4">
          {LINKS.map(({ to, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                end
                className={({ isActive }) =>
                  `inline-flex min-h-11 items-center px-1 text-sm ${
                    isActive ? 'font-bold text-green-800 underline' : 'text-gray-700'
                  }`
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}