import { NavLink } from 'react-router-dom'
import Icon from './Icon'

/** Shared bottom tab bar. items: [{ to, label, icon, end? }] */
export default function TabBar({ items, label = 'Main navigation' }) {
  return (
    <nav
      aria-label={label}
      className="fixed bottom-0 w-full z-50 pb-safe bg-surface-container-lowest/90 backdrop-blur-xl border-t border-outline-variant/40"
    >
      <div className="max-w-xl mx-auto flex items-center justify-around h-[72px] px-space-sm">
        {items.map(({ to, label: text, icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center flex-1 max-w-[110px] h-14 gap-0.5 transition-colors ${
                isActive ? 'text-primary-container' : 'text-on-surface-variant hover:text-primary'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`h-8 w-14 rounded-full flex items-center justify-center transition-colors ${
                    isActive ? 'bg-primary-fixed' : ''
                  }`}
                >
                  <Icon name={icon} filled={isActive} className="text-[24px]" />
                </span>
                <span className={`font-label-md text-label-md ${isActive ? 'font-bold' : ''}`}>{text}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
