import { useState } from 'react'
import { Link, NavLink } from 'react-router'
import { useCart } from '../context/CartContext.jsx'
import { CartIcon, CloseIcon, LampIcon, MenuIcon, UserIcon } from './Icons.jsx'

const NAV_LINKS = [
  { to: '/', label: 'Shop', end: true },
  { to: '/orders', label: 'My Orders' },
]

const navClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'text-clay' : 'text-ink-soft hover:text-ink'
  }`

export default function Header() {
  const { itemCount } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  const cartLabel = `Cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cream/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 text-clay">
          <LampIcon className="size-7" />
          <span className="font-display text-xl font-semibold tracking-tight text-ink">
            Hasthi Crafts
          </span>
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end={link.end} className={navClass}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <Link
            to="/login"
            className="hidden items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-sand hover:text-ink sm:flex"
          >
            <UserIcon className="size-5" />
            Log in
          </Link>

          <Link
            to="/cart"
            aria-label={cartLabel}
            className="relative flex size-11 items-center justify-center rounded-md text-ink-soft transition-colors hover:bg-sand hover:text-ink"
          >
            <CartIcon />
            {itemCount > 0 && (
              <span className="absolute top-1 right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-clay px-1 text-xs font-semibold text-white tabular-nums">
                {itemCount > 99 ? '99+' : itemCount}
              </span>
            )}
          </Link>
          {/* Screen readers hear the new count when it changes, without moving focus */}
          <span className="sr-only" aria-live="polite">
            {cartLabel}
          </span>

          <button
            type="button"
            className="flex size-11 cursor-pointer items-center justify-center rounded-md text-ink-soft transition-colors hover:bg-sand hover:text-ink md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-line md:hidden">
          <ul className="space-y-1 px-4 py-3">
            {[...NAV_LINKS, { to: '/login', label: 'Log in' }, { to: '/register', label: 'Create account' }].map(
              (link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.end}
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      `block rounded-lg px-3 py-3 text-base ${
                        isActive ? 'bg-sand font-medium text-ink' : 'text-ink-soft hover:bg-sand'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                </li>
              ),
            )}
          </ul>
        </nav>
      )}
    </header>
  )
}
