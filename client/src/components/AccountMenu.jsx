import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import * as m from 'motion/react-m'
import { AnimatePresence } from 'motion/react'
import { ChevronDownIcon, UserIcon } from './Icons.jsx'

// "Hi, Kamala ▾" in the header: a small menu with the account pages and Log out.
// A disclosure (button + list of links), closed by Escape, a click outside, or picking a link.
export default function AccountMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)
  const buttonRef = useRef(null)
  const menuId = useId()
  const firstName = user.name.split(' ')[0]

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    const onClick = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onClick)
    }
  }, [open])

  const links = [
    { to: '/account', label: 'Your account' },
    { to: '/orders', label: 'My orders' },
    { to: '/wishlist', label: 'Wishlist' },
    ...(user.role === 'admin' ? [{ to: '/admin', label: 'Shop admin' }] : []),
  ]

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-3 text-sm text-ink-soft transition-colors hover:bg-sand hover:text-ink"
      >
        <UserIcon className="size-5" />
        <span className="max-w-28 truncate">Hi, {firstName}</span>
        <span className="sr-only">: account menu</span>
        <ChevronDownIcon className={`size-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <m.div
            id={menuId}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'top right' }}
            className="absolute top-full right-0 z-50 mt-2 w-56 rounded-2xl border border-line bg-paper p-2 shadow-lg shadow-ink/10"
          >
            <p className="truncate px-3 pt-2 pb-1 text-xs text-ink-soft">{user.email}</p>
            <ul>
              {links.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    onClick={() => setOpen(false)}
                    className="block rounded-xl px-3 py-2.5 text-sm text-ink hover:bg-sand"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li className="mt-1 border-t border-line pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    onLogout()
                  }}
                  className="block w-full cursor-pointer rounded-xl px-3 py-2.5 text-left text-sm text-ink-soft hover:bg-sand hover:text-ink"
                >
                  Log out
                </button>
              </li>
            </ul>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}
