import { Link } from 'react-router'
import { getMyOrders } from '../api/client.js'
import useFetch from '../hooks/useFetch.js'
import { formatLKR } from '../utils/format.js'
import ErrorMessage from '../components/ErrorMessage.jsx'
import OrderStatus, { formatDate, orderNumber } from '../components/OrderStatus.jsx'
import ProductImage from '../components/ProductImage.jsx'
import Spinner from '../components/Spinner.jsx'
import InvoiceButton from '../components/InvoiceButton.jsx'
import { ChevronRightIcon } from '../components/Icons.jsx'

export default function MyOrders() {
  const { status, data: orders, error, retry } = useFetch((signal) => getMyOrders({ signal }), 'mine')

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-title font-medium">My orders</h1>

      <div className="mt-8">
        {status === 'loading' && <Spinner label="Loading your orders" />}
        {status === 'error' && (
          <ErrorMessage title="We couldn’t load your orders" message={error.message} onRetry={retry} />
        )}
        {status === 'success' && orders.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line px-6 py-14 text-center">
            <p className="text-lg font-medium">No orders yet</p>
            <p className="mt-1 text-ink-soft">When you place an order, it will show up here.</p>
            <Link
              to="/"
              className="mt-6 inline-flex min-h-11 items-center rounded-full bg-clay px-6 text-sm font-medium text-white transition-colors hover:bg-clay-dark"
            >
              Start shopping
            </Link>
          </div>
        )}
        {status === 'success' && orders.length > 0 && (
          <ul className="space-y-4">
            {orders.map((order) => {
              const pieces = order.items.reduce((sum, item) => sum + item.quantity, 0)
              return (
                // The download button sits beside the link (a button can't go inside a link)
                <li
                  key={order._id}
                  className="flex items-center rounded-2xl border border-line bg-paper pr-2 transition-colors has-[a:hover]:border-ink-soft sm:pr-3"
                >
                  <Link
                    to={`/orders/${order._id}`}
                    className="group flex min-w-0 flex-1 items-center gap-4 rounded-2xl p-4 sm:p-5"
                  >
                    {/* First few product photos */}
                    <div className="hidden shrink-0 -space-x-4 sm:flex">
                      {order.items.slice(0, 3).map((item) => (
                        <ProductImage
                          key={item.product}
                          src={item.image}
                          alt=""
                          className="size-14 rounded-lg border-2 border-white bg-sand"
                        />
                      ))}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <p className="font-semibold">Order {orderNumber(order._id)}</p>
                        <OrderStatus status={order.status} />
                      </div>
                      <p className="mt-1 text-sm text-ink-soft">
                        {formatDate(order.createdAt)} · {pieces} {pieces === 1 ? 'item' : 'items'}
                      </p>
                    </div>

                    <p className="font-semibold tabular-nums">{formatLKR(order.totalAmount)}</p>
                    <ChevronRightIcon className="size-5 shrink-0 text-ink-soft transition-transform group-hover:translate-x-0.5" />
                  </Link>
                  <span aria-hidden="true" className="h-8 w-px shrink-0 bg-line" />
                  <InvoiceButton orderId={order._id} variant="icon" className="ml-1 sm:ml-2" />
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
