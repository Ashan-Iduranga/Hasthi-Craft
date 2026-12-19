import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { CATEGORIES } from '../data/categories.js'
import { LampIcon } from './Icons.jsx'

const YEAR = new Date().getFullYear()
const linkClass = 'text-cream/80 transition-colors hover:text-white'

function Column({ title, children }) {
  return (
    <div>
      <p className="text-xs font-semibold tracking-[0.2em] text-sand uppercase">{title}</p>
      <ul className="mt-5 space-y-3 text-sm">{children}</ul>
    </div>
  )
}

export default function Footer() {
  const { user } = useAuth()
  return (
    <footer className="mt-24 bg-clay-dark text-cream">
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:px-8">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" className="inline-flex items-center gap-2">
              <LampIcon className="size-7 text-sand" />
              <span className="font-display text-2xl font-medium">Hasthi Crafts</span>
            </Link>
            <p className="mt-4 max-w-xs font-display text-lg leading-snug text-cream/90 italic">
              Made by hand in the craft villages of Sri Lanka.
            </p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/75">
              Masks from Ambalangoda, brass from Pilimatalawa, clay from Molagoda, and more. Delivered
              island-wide, paid in cash at your door.
            </p>
          </div>

          <Column title="Shop">
            {CATEGORIES.map((category) => (
              <li key={category.id}>
                <Link to={`/?category=${category.id}#shop`} className={linkClass}>
                  {category.label}
                </Link>
              </li>
            ))}
          </Column>

          <Column title="Account">
            {!user && (
              <>
                <li><Link to="/login" className={linkClass}>Log in</Link></li>
                <li><Link to="/register" className={linkClass}>Create account</Link></li>
              </>
            )}
            <li><Link to="/account" className={linkClass}>Your account</Link></li>
            <li><Link to="/orders" className={linkClass}>My orders</Link></li>
            <li><Link to="/wishlist" className={linkClass}>Wishlist</Link></li>
            <li><Link to="/cart" className={linkClass}>Cart</Link></li>
          </Column>

          <Column title="About">
            <li><Link to="/#story" className={linkClass}>Our story</Link></li>
            <li><Link to="/#crafts" className={linkClass}>The crafts</Link></li>
            <li><Link to="/credits" className={linkClass}>Photo credits</Link></li>
          </Column>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-cream/20 pt-6 text-xs text-cream/70">
          <p>© {YEAR} Hasthi Crafts. A student project for the CodeAlpha internship; not a real shop.</p>
          <p>Cash on delivery · Island-wide delivery</p>
        </div>
      </div>
    </footer>
  )
}
