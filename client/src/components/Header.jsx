import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router'
import * as m from 'motion/react-m'
import { AnimatePresence } from 'motion/react'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useWishlist } from '../context/WishlistContext.jsx'
import { useCartUI } from '../context/CartUIContext.jsx'
import AccountMenu from './AccountMenu.jsx'
import { notify } from '../utils/notify.js'
import useActiveSection from '../hooks/useActiveSection.js'
import SearchPanel from './search/SearchPanel.jsx'
import { CartIcon, CloseIcon, HeartIcon, LampIcon, MenuIcon, SearchIcon, UserIcon } from './Icons.jsx'

// Links to parts of the home page; Layout scrolls to the #id.
// The link for the part on screen is underlined (see useActiveSection).
const NAV_LINKS = [
  { to: '/#shop', label: 'Shop', section: 'shop' },
  { to: '/#crafts', label: 'Crafts', section: 'crafts' },
  { to: '/#story', label: 'Our story', section: 'story' },
]
const SECTION_IDS = ['crafts', 'story', 'shop']

const navLinkClass = (active) =>
  `relative py-2 text-sm font-medium tracking-wide transition-colors hover:text-ink ${
    active ? 'text-ink after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-clay' : 'text-ink-soft'
  }`

const mobileLinkClass = (active) =>
  `block rounded-xl px-3 py-3 text-base ${active ? 'bg-sand font-medium text-ink' : 'text-ink-soft hover:bg-sand'}`

const iconButton =
  'relative flex size-11 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-sand hover:text-ink'

function Badge({ count, tone = 'bg-clay' }) {
  return (
    <span
      className={`absolute top-1 right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full ${tone} px-1 text-[0.7rem] font-semibold text-white tabular-nums`}
    >
      {count > 99 ? '99+' : count}
    </span>
  )
}

export default function Header() {
  const { itemCount, clearCart } = useCart()
  const { user, logout } = useAuth()
  const { count: savedCount } = useWishlist()
  const { openCart } = useCartUI()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)
  // The search bar remembers the page it was opened on, so changing page closes it
  const { pathname } = useLocation()
  const activeSection = useActiveSection(SECTION_IDS, pathname === '/')
  const menuButtonRef = useRef(null)
  const headerRef = useRef(null)

  // Phone menu: Escape or a tap outside closes it (focus back on the menu button),
  // and the page behind it doesn't scroll while it's open
  useEffect(() => {
    if (!menuOpen) return
    document.documentElement.classList.add('overflow-hidden')
    function onKey(e) {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }
    function onPointer(e) {
      if (!headerRef.current?.contains(e.target)) setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.documentElement.classList.remove('overflow-hidden')
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [menuOpen])
  const [searchPath, setSearchPath] = useState(null)
  const searchOpen = searchPath === pathname
  const closeSearch = useCallback((returnFocus) => {
    setSearchPath(null)
    // Two search buttons exist (phone and desktop); focus the one on screen
    if (returnFocus) [...document.querySelectorAll('[data-search-toggle]')].find((b) => b.offsetParent)?.focus()
  }, [])

  const searchButton = (visibility) => (
    <button
      type="button"
      data-search-toggle
      aria-expanded={searchOpen}
      aria-controls="site-search"
      onClick={() => {
        closeMenu()
        setSearchPath(searchOpen ? null : pathname)
      }}
      className={`${iconButton} ${visibility} cursor-pointer ${searchOpen ? 'bg-sand text-ink' : ''}`}
    >
      {searchOpen ? <CloseIcon /> : <SearchIcon />}
      <span className="sr-only">{searchOpen ? 'Close search' : 'Search'}</span>
    </button>
  )

  // The cart is saved on the server, so the browser copy is cleared on log out
  // (the next person using this browser won't see it)
  function handleLogout() {
    clearCart()
    logout()
    closeMenu()
    navigate('/')
    notify.info('You’ve logged out. See you soon.', { id: 'auth' })
  }

  const mobileLinks = [
    ...NAV_LINKS,
    ...(user
      ? [
          { to: '/account', label: 'Your account' },
          { to: '/orders', label: 'My orders' },
          { to: '/wishlist', label: 'Wishlist' },
          ...(user.role === 'admin' ? [{ to: '/admin', label: 'Shop admin' }] : []),
        ]
      : [
          { to: '/login', label: 'Log in' },
          { to: '/register', label: 'Create account' },
        ]),
  ]

  const cartLabel = `Cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`
  const wishlistLabel = user ? `Wishlist, ${savedCount} saved` : 'Wishlist'

  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-line/80 bg-cream/90 backdrop-blur-md">
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 sm:px-6 md:h-20 lg:px-8">
        {/* Left: menu button on phones, main links on wider screens */}
        <div className="flex items-center">
          <button
            ref={menuButtonRef}
            type="button"
            className={`${iconButton} -ml-2 cursor-pointer md:hidden`}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => {
              setSearchPath(null)
              setMenuOpen((open) => !open)
            }}
          >
            <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
          {/* Phones: search sits on the left so the shop name stays centred */}
          {searchButton('md:hidden')}
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-7">
              {NAV_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    aria-current={activeSection === link.section ? 'location' : undefined}
                    className={navLinkClass(activeSection === link.section)}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Centre: the shop name */}
        <Link to="/" onClick={closeMenu} className="group flex flex-col items-center text-center">
          <span className="flex items-center gap-2">
            <LampIcon className="size-6 text-clay transition-transform duration-300 group-hover:-rotate-6 md:size-7" />
            <span className="font-display text-[1.45rem] leading-none font-medium tracking-tight text-ink md:text-[1.75rem]">
              Hasthi Crafts
            </span>
          </span>
          <span className="mt-1 hidden text-[0.62rem] font-semibold tracking-[0.3em] text-ink-soft uppercase md:block">
            Handmade in Sri Lanka
          </span>
        </Link>

        {/* Right: search, account, wishlist, cart */}
        <div className="flex items-center justify-end gap-0.5">
          {searchButton('hidden md:flex')}

          <div className="hidden md:block">
            {user ? (
              <AccountMenu user={user} onLogout={handleLogout} />
            ) : (
              <Link
                to="/login"
                className="flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-medium text-ink-soft transition-colors hover:bg-sand hover:text-ink"
              >
                <UserIcon className="size-5" />
                Log in
              </Link>
            )}
          </div>

          <Link to="/wishlist" aria-label={wishlistLabel} className={`${iconButton} hidden min-[380px]:flex`}>
            <HeartIcon />
            {user && savedCount > 0 && <Badge count={savedCount} tone="bg-ink" />}
          </Link>

          {/* Opens the cart panel; the full cart page is linked from inside it */}
          <button
            type="button"
            onClick={() => {
              closeMenu()
              openCart()
            }}
            aria-label={cartLabel}
            aria-haspopup="dialog"
            className={`${iconButton} -mr-2 cursor-pointer md:mr-0`}
          >
            <CartIcon />
            {itemCount > 0 && <Badge count={itemCount} />}
          </button>
          {/* Screen readers hear the new count when it changes, without moving focus */}
          <span className="sr-only" aria-live="polite">
            {cartLabel}
          </span>
        </div>
      </div>

      <AnimatePresence>{searchOpen && <SearchPanel id="site-search" onClose={closeSearch} />}</AnimatePresence>

      {/* Phone menu: slides down under the bar */}
      <AnimatePresence>
        {menuOpen && (
          <m.nav
            id="mobile-nav"
            aria-label="Mobile"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-line bg-cream md:hidden"
          >
            <ul className="space-y-1 px-4 py-3">
              {mobileLinks.map((link) => (
                <li key={link.to}>
                  {link.section ? (
                    <Link
                      to={link.to}
                      onClick={closeMenu}
                      aria-current={activeSection === link.section ? 'location' : undefined}
                      className={mobileLinkClass(activeSection === link.section)}
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <NavLink to={link.to} onClick={closeMenu} className={({ isActive }) => mobileLinkClass(isActive)}>
                      {link.label}
                    </NavLink>
                  )}
                </li>
              ))}
              {user && (
                <li className="mt-2 border-t border-line pt-2">
                  <p className="px-3 py-2 text-sm text-ink-soft">Logged in as {user.name}</p>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="block w-full cursor-pointer rounded-xl px-3 py-3 text-left text-base text-ink-soft hover:bg-sand"
                  >
                    Log out
                  </button>
                </li>
              )}
            </ul>
          </m.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
