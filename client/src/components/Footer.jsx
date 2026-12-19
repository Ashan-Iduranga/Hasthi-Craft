import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { CATEGORIES } from '../data/categories.js'

const YEAR = new Date().getFullYear()

export default function Footer() {
  const { user } = useAuth()
  return (
    <footer className="mt-20 border-t border-line bg-sand/60">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div className="col-span-2">
            <p className="font-display text-lg font-semibold">Hasthi Crafts</p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
              Handmade pieces from Sri Lankan craft villages: masks from Ambalangoda, brass from
              Pilimatalawa, clay from Molagoda and more.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold">Shop</p>
            <ul className="mt-4 space-y-2 text-sm text-ink-soft">
              {CATEGORIES.map((category) => (
                <li key={category.id}>
                  <Link to={`/?category=${category.id}`} className="hover:text-ink">
                    {category.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold">Account</p>
            <ul className="mt-4 space-y-2 text-sm text-ink-soft">
              {!user && (
                <>
                  <li><Link to="/login" className="hover:text-ink">Log in</Link></li>
                  <li><Link to="/register" className="hover:text-ink">Create account</Link></li>
                </>
              )}
              <li><Link to="/account" className="hover:text-ink">Your account</Link></li>
              <li><Link to="/orders" className="hover:text-ink">My orders</Link></li>
              <li><Link to="/wishlist" className="hover:text-ink">Wishlist</Link></li>
              <li><Link to="/cart" className="hover:text-ink">Cart</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-line pt-6 text-xs text-ink-soft">
          <p>
            © {YEAR} Hasthi Crafts. A student project for the CodeAlpha
            internship; not a real shop.{' '}
            <Link to="/credits" className="underline underline-offset-4 hover:text-ink">
              Photo credits
            </Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
