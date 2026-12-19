import { Suspense, useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import Spinner from './Spinner.jsx'
import CartDrawer from './cart/CartDrawer.jsx'
import AddedToast from './cart/AddedToast.jsx'
import Notes from './Notes.jsx'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Scroll to part of a page. Sections above it may still be loading and push it down,
// so keep it in view while the page grows (for up to 2 s, or until the user scrolls).
function scrollToSection(target) {
  target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  let firstCall = true // the observer also reports once when it starts: skip that one
  const observer = new ResizeObserver(() => {
    if (firstCall) firstCall = false
    else target.scrollIntoView({ behavior: 'auto' })
  })
  observer.observe(document.body)
  const stop = () => {
    observer.disconnect()
    clearTimeout(timer)
    for (const type of USER_SCROLL_EVENTS) window.removeEventListener(type, stop)
  }
  const timer = setTimeout(stop, 2000)
  for (const type of USER_SCROLL_EVENTS) window.addEventListener(type, stop, { passive: true })
  return stop
}
const USER_SCROLL_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown']

export default function Layout() {
  // key changes on every click, so clicking the same /#crafts link again still scrolls
  const { pathname, hash, key } = useLocation()
  const mainRef = useRef(null)
  const lastPath = useRef(pathname)

  useEffect(() => {
    // A link to part of a page (e.g. /#story): scroll that part into view
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (target) {
        lastPath.current = pathname
        return scrollToSection(target)
      }
    }
    // A new page: scroll to the top and move keyboard focus to the new content
    // (skipped on first load, when the path has not changed)
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname, hash, key])

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-cream"
      >
        Skip to content
      </a>
      {/* Announcement bar: the three things every shopper asks first */}
      <p className="bg-ink px-4 py-2 text-center text-[0.68rem] font-medium tracking-[0.22em] text-cream/90 uppercase">
        <span className="hidden sm:inline">Handmade in Sri Lanka</span>
        <span aria-hidden="true" className="mx-3 hidden text-brass sm:inline">✦</span>
        Cash on delivery
        <span aria-hidden="true" className="mx-3 text-brass">✦</span>
        Island-wide delivery
      </p>
      <Header />
      <main id="main" ref={mainRef} tabIndex={-1} className="flex-1 outline-none">
        {/* Shown for a moment while a page's code downloads (pages load on demand) */}
        <Suspense fallback={<Spinner label="Loading the page" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <CartDrawer />
      <AddedToast />
      <Notes />
    </div>
  )
}
