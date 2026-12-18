import { Link, useLocation, useParams } from 'react-router'
import { getOrder } from '../api/client.js'
import useFetch from '../hooks/useFetch.js'
import { formatLKR } from '../utils/format.js'
import ErrorMessage from '../components/ErrorMessage.jsx'
import OrderStatus, { formatDate, orderNumber } from '../components/OrderStatus.jsx'
import ProductImage from '../components/ProductImage.jsx'
import Spinner from '../components/Spinner.jsx'
import { CheckIcon } from '../components/Icons.jsx'

export default function OrderDetails() {
  const { id } = useParams()
  const location = useLocation()
  // Set by the checkout page right after the order is placed
  const justPlaced = Boolean(location.state?.justPlaced)
  const { status, data: order, error, retry } = useFetch((signal) => getOrder(id, { signal }), id)

  if (status === 'loading') return <Spinner label="Loading your order" />
  if (status === 'error') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <ErrorMessage
          title={error.status === 404 ? 'Order not found' : 'We couldn’t load this order'}
          message={error.status === 404 ? 'Check the link, or open it from My orders.' : error.message}
          onRetry={error.status === 404 ? undefined : retry}
        />
      </div>
    )
  }

  const address = order.shippingAddress

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {justPlaced && (
        <div className="mb-8 flex gap-4 rounded-2xl border border-leaf/30 bg-leaf/10 p-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-leaf text-white">
            <CheckIcon />
          </span>
          <div>
            <p className="font-display text-xl font-semibold">Thank you, your order is placed</p>
            <p className="mt-1 text-sm text-ink-soft">
              We’ll call {address.phone} before delivery. Please keep {formatLKR(order.totalAmount)} ready in cash.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">Order {orderNumber(order._id)}</h1>
        <OrderStatus status={order.status} />
      </div>
      <p className="mt-1 text-ink-soft">Placed on {formatDate(order.createdAt)}</p>

      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_18rem]">
        <ul className="divide-y divide-line border-y border-line">
          {order.items.map((item) => (
            <li key={item.product} className="flex items-center gap-4 py-4">
              <ProductImage src={item.image} alt="" className="size-16 shrink-0 rounded-lg bg-sand" />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-ink-soft tabular-nums">
                  {item.quantity} × {formatLKR(item.price)}
                </p>
              </div>
              <p className="font-medium tabular-nums">{formatLKR(item.price * item.quantity)}</p>
            </li>
          ))}
        </ul>

        <div className="space-y-6">
          <dl className="space-y-3 rounded-2xl bg-sand/60 p-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Subtotal</dt>
              <dd className="tabular-nums">{formatLKR(order.itemsTotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Delivery</dt>
              <dd className="tabular-nums">{order.shippingFee === 0 ? 'Free' : formatLKR(order.shippingFee)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatLKR(order.totalAmount)}</dd>
            </div>
            <div className="flex justify-between text-ink-soft">
              <dt>Payment</dt>
              <dd>Cash on delivery</dd>
            </div>
          </dl>

          <div className="text-sm">
            <h2 className="font-semibold">Delivering to</h2>
            <address className="mt-2 leading-relaxed text-ink-soft not-italic">
              {address.fullName}
              <br />
              {address.line1}
              <br />
              {address.city} {address.postalCode}
              <br />
              {address.phone}
            </address>
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-4">
        <Link
          to="/orders"
          className="inline-flex min-h-11 items-center rounded-lg border border-line px-5 text-sm font-medium transition-colors hover:bg-sand"
        >
          All my orders
        </Link>
        <Link
          to="/"
          className="inline-flex min-h-11 items-center rounded-lg bg-clay px-5 text-sm font-medium text-white transition-colors hover:bg-clay-dark"
        >
          Keep shopping
        </Link>
      </div>
    </section>
  )
}
