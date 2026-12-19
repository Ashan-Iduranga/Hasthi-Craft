import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import RequireAuth from './RequireAuth.jsx'

// Wrap admin pages. Guests go to /login; logged-in customers see a short
// explanation. The server checks the role again on every admin request.
export default function RequireAdmin({ children }) {
  const { user } = useAuth()
  return (
    <RequireAuth>
      {user?.role === 'admin' ? (
        children
      ) : (
        <section className="mx-auto max-w-xl px-4 py-16 text-center">
          <h1 className="font-display text-3xl font-semibold">Admins only</h1>
          <p className="mt-3 text-ink-soft">
            This part of the site is for shop staff. You’re logged in as {user?.email}, which is a customer
            account.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-clay px-6 text-sm font-medium text-white transition-colors hover:bg-clay-dark"
          >
            Back to the shop
          </Link>
        </section>
      )}
    </RequireAuth>
  )
}
