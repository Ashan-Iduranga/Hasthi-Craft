import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useWishlist } from '../context/WishlistContext.jsx'
import { CartIcon, CloseIcon, HeartIcon, LampIcon, MenuIcon, UserIcon } from './Icons.jsx'

const NAV_LINKS = [
  { to: '/', label: 'Shop', end: true },
  { to: '/orders', label: 'My Orders' },
]

const navClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'text-clay' : 'text-ink-soft hover:text-ink'
  }`

export default function Header() {
  const { itemCount, clearCart } = useCart()
  const { user, logout } = useAuth()
  const { count: savedCount } = useWishlist()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  // The cart is saved on the server, so the browser copy is cleared on log out
  // (the next person using this browser won't see it)
  function handleLogout() {
    clearCart()
    logout()
    closeMenu()
    navigate('/')
  }

  const firstName = user?.name.split(' ')[0]
  // Admins get an extra link to the shop admin
  const navLinks = user?.role === 'admin' ? [...NAV_LINKS, { to: '/admin', label: 'Admin' }] : NAV_LINKS
  const accountLinks = user ? [{ to: '/account', label: 'Your account' }] : [
    { to: '/login', label: 'Log in' },
    { to: '/register', label: 'Create account' },
  ]

  const cartLabel = `Cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`
  const wishlistLabel = user ? `Wishlist, ${savedCount} saved` : 'Wishlist'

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
            {navLinks.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end={link.end} className={navClass}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1">
          {user ? (
            <div className="hidden items-center gap-1 sm:flex">
              <NavLink
                to="/account"
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-2 rounded-md px-2 text-sm transition-colors hover:bg-sand hover:text-ink ${
                    isActive ? 'text-clay' : 'text-ink-soft'
                  }`
                }
              >
                <UserIcon className="size-5" />
                <span className="max-w-32 truncate" title={`${user.name}: your account`}>
                  Hi, {firstName}
                </span>
                <span className="sr-only">(your account)</span>
              </NavLink>
              <button
                type="button"
                onClick={handleLogout}
                className="min-h-11 cursor-pointer rounded-md px-3 text-sm font-medium text-ink-soft transition-colors hover:bg-sand hover:text-ink"
              >
                Log out
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-sand hover:text-ink sm:flex"
            >
              <UserIcon className="size-5" />
              Log in
            </Link>
          )}

          <Link
            to="/wishlist"
            aria-label={wishlistLabel}
            className="relative flex size-11 items-center justify-center rounded-md text-ink-soft transition-colors hover:bg-sand hover:text-ink"
          >
            <HeartIcon />
            {user && savedCount > 0 && (
              <span className="absolute top-1 right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-xs font-semibold text-white tabular-nums">
                {savedCount > 99 ? '99+' : savedCount}
              </span>
            )}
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
            {[...navLinks, ...accountLinks].map(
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
            {user && (
              <li className="mt-2 border-t border-line pt-2">
                <p className="px-3 py-2 text-sm text-ink-soft">Logged in as {user.name}</p>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="block w-full cursor-pointer rounded-lg px-3 py-3 text-left text-base text-ink-soft hover:bg-sand"
                >
                  Log out
                </button>
              </li>
            )}
          </ul>
        </nav>
      )}
    </header>
  )
}
