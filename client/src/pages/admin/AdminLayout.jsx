import { Suspense, useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import Spinner from '../../components/Spinner.jsx'
import { getStockAlerts } from '../../api/client.js'

// How many products need restocking (sold out + low). Asked again on every
// admin page change, so the badge updates right after a product is restocked.
function useStockAlerts() {
  const { pathname, search } = useLocation()
  const [alerts, setAlerts] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    getStockAlerts({ signal: controller.signal })
      .then(setAlerts)
      .catch(() => {}) // only a hint: the pages show their own errors
    return () => controller.abort()
  }, [pathname, search])
  return alerts
}

const TABS = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/orders', label: 'Orders' },
]

// Frame for every admin page: a heading and the three section tabs
export default function AdminLayout() {
  const alerts = useStockAlerts()
  const restock = alerts ? alerts.low + alerts.soldOut : 0

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line">
        <p className="pb-3 text-sm font-medium text-ink-soft">Shop admin</p>
        <nav aria-label="Admin sections" className="-mb-px">
          <ul className="flex gap-1">
            {TABS.map((tab) => (
              <li key={tab.to}>
                <NavLink
                  to={tab.to}
                  end={tab.end}
                  className={({ isActive }) =>
                    `inline-flex min-h-11 items-center border-b-2 px-3 text-sm font-medium transition-colors ${
                      isActive ? 'border-clay text-ink' : 'border-transparent text-ink-soft hover:text-ink'
                    }`
                  }
                >
                  {tab.label}
                  {tab.to === '/admin/products' && restock > 0 && (
                    <span
                      className={`ml-2 inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-xs leading-5 font-semibold tabular-nums ${
                        alerts.soldOut ? 'bg-red-700 text-white' : 'bg-brass/25 text-ink'
                      }`}
                    >
                      {restock}
                      <span className="sr-only"> {restock === 1 ? 'needs' : 'need'} restocking</span>
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="pt-8">
        <Suspense fallback={<Spinner label="Loading" />}>
          <Outlet />
        </Suspense>
      </div>
    </div>
  )
}

