import { Link } from 'react-router'
import { getAdminSummary } from '../../api/client.js'
import useFetch from '../../hooks/useFetch.js'
import { formatLKR } from '../../utils/format.js'
import { ADMIN_STATUS_LABELS } from '../../data/orderStatus.js'
import ErrorMessage from '../../components/ErrorMessage.jsx'
import Spinner from '../../components/Spinner.jsx'
import ProductImage from '../../components/ProductImage.jsx'
import OrderStatus, { formatDate, orderNumber } from '../../components/OrderStatus.jsx'

function Stat({ label, value, note, to }) {
  const body = (
    <>
      <p className="text-sm text-ink-soft">{label}</p>
      <p className="mt-1 font-display text-3xl font-semibold tabular-nums">{value}</p>
      {note && <p className="mt-1 text-sm text-ink-soft">{note}</p>}
    </>
  )
  const box = 'block rounded-xl border border-line bg-white p-5'
  return to ? (
    <Link to={to} className={`${box} transition-colors hover:border-ink-soft`}>
      {body}
    </Link>
  ) : (
    <div className={box}>{body}</div>
  )
}

function Panel({ title, action, children }) {
  return (
    <section className="rounded-xl border border-line bg-white">
      <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
        <h2 className="font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

const panelLink = 'text-sm font-medium text-clay underline-offset-4 hover:underline'

export default function Dashboard() {
  const { status, data, error, retry } = useFetch((signal) => getAdminSummary({ signal }), 'summary')

  if (status === 'loading') return <Spinner label="Loading the dashboard" />
  if (status === 'error') {
    return <ErrorMessage title="We couldn’t load the dashboard" message={error.message} onRetry={retry} />
  }

  const { products, orders, recentOrders } = data
  const waiting = orders.byStatus.pending

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Dashboard</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Sales" value={formatLKR(orders.revenue)} note="All orders except cancelled" />
        <Stat
          label="Orders"
          value={orders.total}
          note={waiting ? `${waiting} waiting to be packed` : 'None waiting'}
          to={waiting ? '/admin/orders?status=pending' : '/admin/orders'}
        />
        <Stat
          label="Products in the shop"
          value={products.active}
          note={products.archived ? `${products.archived} archived` : 'None archived'}
          to="/admin/products"
        />
        <Stat
          label="Low on stock"
          value={products.lowStock.length}
          note={`${products.lowStockLimit} or fewer left`}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Panel title="Recent orders" action={<Link to="/admin/orders" className={panelLink}>All orders</Link>}>
          {recentOrders.length === 0 ? (
            <p className="px-5 py-8 text-sm text-ink-soft">
              No orders yet. They’ll appear here as soon as a customer checks out.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {recentOrders.map((order) => (
                <li key={order._id}>
                  <Link
                    to={`/admin/orders/${order._id}`}
                    className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-cream"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">
                        {orderNumber(order._id)}{' '}
                        <span className="font-normal text-ink-soft">· {order.user?.name ?? 'Deleted account'}</span>
                      </p>
                      <p className="text-sm text-ink-soft">{formatDate(order.createdAt)}</p>
                    </div>
                    <OrderStatus status={order.status} label={ADMIN_STATUS_LABELS[order.status]} />
                    <p className="w-28 text-right font-medium tabular-nums">{formatLKR(order.totalAmount)}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Low on stock" action={<Link to="/admin/products" className={panelLink}>All products</Link>}>
          {products.lowStock.length === 0 ? (
            <p className="px-5 py-8 text-sm text-ink-soft">
              Every product has more than {products.lowStockLimit} in stock.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {products.lowStock.map((product) => (
                <li key={product._id}>
                  <Link
                    to={`/admin/products/${product._id}/edit`}
                    className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-cream"
                  >
                    <ProductImage src={product.image} alt="" className="size-10 rounded-md bg-sand" loading="lazy" />
                    <p className="min-w-0 flex-1 truncate font-medium">{product.name}</p>
                    <p className={`text-sm font-medium ${product.stock === 0 ? 'text-red-700' : 'text-ink-soft'}`}>
                      {product.stock === 0 ? 'Sold out' : `${product.stock} left`}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  )
}
