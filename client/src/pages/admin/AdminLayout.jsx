import { Suspense } from 'react'
import { NavLink, Outlet } from 'react-router'
import Spinner from '../../components/Spinner.jsx'

const TABS = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/orders', label: 'Orders' },
]

// Frame for every admin page: a heading and the three section tabs
export default function AdminLayout() {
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

