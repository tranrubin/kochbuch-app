import { Heart, Home, User, UtensilsCrossed } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const TABS = [
  { to: '/home', label: 'home', Icon: Home },
  { to: '/recipes', label: 'recipes', Icon: UtensilsCrossed },
  { to: '/favorites', label: 'favorites', Icon: Heart },
  { to: '/profile', label: 'profile', Icon: User },
]

export function BottomTabBar() {
  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center pb-3">
      <div className="pointer-events-auto flex w-[min(100%-1.5rem,26rem)] items-center justify-around rounded-[2rem] bg-ink px-2 py-2.5 shadow-float">
        {TABS.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `tap flex min-w-[4.25rem] flex-col items-center gap-1 rounded-2xl px-2 py-1.5 transition-colors ${
                isActive ? 'text-white' : 'text-white/45'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={21} strokeWidth={isActive ? 2.5 : 2} />
                <span className={`text-[11px] ${isActive ? 'font-bold' : 'font-semibold'}`}>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
