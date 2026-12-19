import { Link, useSearchParams } from 'react-router'
import { getAdminOrders } from '../../api/client.js'
import useFetch from '../../hooks/useFetch.js'
import { formatLKR } from '../../utils/format.js'
import { ADMIN_STATUS_LABELS, ORDER_STATUSES } from '../../data/orderStatus.js'
import ErrorMessage from '../../components/ErrorMessage.jsx'
import Spinner from '../../components/Spinner.jsx'
import OrderStatus, { formatDate, orderNumber } from '../../components/OrderStatus.jsx'

const FILTERS = [{ id: '', label: 'All' }, ...ORDER_STATUSES.map((id) => ({ id, label: ADMIN_STATUS_LABELS[id] }))]

const pageButton =
  'inline-flex min-h-11 items-center rounded-lg border border-line bg-white px-4 text-sm font-medium transition-colors hover:border-ink-soft aria-disabled:pointer-events-none aria-disabled:opacity-40'

export default function Orders() {
  // Filter and page live in the URL, so Back and shared links keep them
  const [searchParams] = useSearchParams()
  const status = searchParams.get('status') ?? ''
  const page = Math.max(parseInt(searchParams.get('page'), 10) || 1, 1)

  const { status: loadStatus, data, error, retry } = useFetch(
    (signal) => getAdminOrders({ status, page }, { signal }),
    `${status}|${page}`,
  )

  const linkTo = (changes) => {
    const params = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(changes)) {
      if (value && !(key === 'page' && value === 1)) params.set(key, value)
      else params.delete(key)
    }
    const search = params.toString()
    return search ? `?${search}` : '.'
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Orders</h1>

      <nav aria-label="Filter orders by status" className="mt-6">
        <ul className="flex flex-wrap gap-2">
          {FILTERS.map((filter) => (
            <li key={filter.id}>
              <Link
                to={linkTo({ status: filter.id, page: 1 })}
                aria-current={status === filter.id ? 'page' : undefined}
                className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors ${
                  status === filter.id ? 'border-ink bg-ink text-cream' : 'border-line bg-white text-ink-soft hover:text-ink'
                }`}
              >
                {filter.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-6">
        {loadStatus === 'loading' && <Spinner label="Loading orders" />}
        {loadStatus === 'error' && (
          <ErrorMessage title="We couldn’t load the orders" message={error.message} onRetry={retry} />
        )}
        {loadStatus === 'success' && data.orders.length === 0 && (
          <div className="rounded-xl border border-dashed border-line px-6 py-12 text-center">
            <p className="font-medium">
              {status ? `No ${ADMIN_STATUS_LABELS[status].toLowerCase()} orders` : 'No orders yet'}
            </p>
            <p className="mt-1 text-sm text-ink-soft">
              {status ? 'Pick another status to see more.' : 'Orders appear here as soon as customers check out.'}
            </p>
          </div>
        )}
        {loadStatus === 'success' && data.orders.length > 0 && (
          <>
            <div className="relative overflow-x-auto rounded-xl border border-line bg-white">
              <table className="w-full min-w-[44rem] text-left text-sm">
                <caption className="sr-only">Orders, newest first</caption>
                <thead className="border-b border-line bg-cream text-ink-soft">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">Order</th>
                    <th scope="col" className="px-4 py-3 font-medium">Customer</th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">Items</th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">Total</th>
                    <th scope="col" className="px-4 py-3 font-medium">Status</th>
                    <th scope="col" className="px-4 py-3"><span className="sr-only">Details</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.orders.map((order) => {
                    const pieces = order.items.reduce((sum, item) => sum + item.quantity, 0)
                    return (
                      <tr key={order._id} className="hover:bg-cream/60">
                        <td className="px-4 py-3">
                          <p className="font-medium">{orderNumber(order._id)}</p>
                          <p className="text-ink-soft">{formatDate(order.createdAt)}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p>{order.user?.name ?? 'Deleted account'}</p>
                          <p className="text-ink-soft">{order.shippingAddress.city}</p>
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">{pieces}</td>
                        <td className="px-4 py-3 text-right font-medium tabular-nums">{formatLKR(order.totalAmount)}</td>
                        <td className="px-4 py-3">
                          <OrderStatus status={order.status} label={ADMIN_STATUS_LABELS[order.status]} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            to={`/admin/orders/${order._id}`}
                            className="inline-flex min-h-11 items-center rounded-md px-3 font-medium text-clay hover:bg-sand"
                          >
                            View<span className="sr-only"> order {orderNumber(order._id)}</span>
                          </Link>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-soft">
              <p>
                {data.total} {data.total === 1 ? 'order' : 'orders'} · page {data.page} of {data.pages}
              </p>
              {data.pages > 1 && (
                <nav aria-label="Pages" className="flex gap-2">
                  <Link
                    to={linkTo({ page: data.page - 1 })}
                    aria-disabled={data.page <= 1 || undefined}
                    tabIndex={data.page <= 1 ? -1 : undefined}
                    className={pageButton}
                  >
                    Previous
                  </Link>
                  <Link
                    to={linkTo({ page: data.page + 1 })}
                    aria-disabled={data.page >= data.pages || undefined}
                    tabIndex={data.page >= data.pages ? -1 : undefined}
                    className={pageButton}
                  >
                    Next
                  </Link>
                </nav>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
