import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { cancelMyOrder, getOrder } from '../api/client.js'
import useFetch from '../hooks/useFetch.js'
import { formatLKR } from '../utils/format.js'
import ErrorMessage from '../components/ErrorMessage.jsx'
import OrderStatus, { formatDate, orderNumber } from '../components/OrderStatus.jsx'
import ProductImage from '../components/ProductImage.jsx'
import Spinner from '../components/Spinner.jsx'
import InvoiceButton from '../components/InvoiceButton.jsx'
import OrderTracker from '../components/OrderTracker.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import { CheckIcon } from '../components/Icons.jsx'
import { notify } from '../utils/notify.js'

export default function OrderDetails() {
  const { id } = useParams()
  const location = useLocation()
  // Set by the checkout page right after the order is placed
  const justPlaced = Boolean(location.state?.justPlaced)
  const { status, data: loaded, error, retry } = useFetch((signal) => getOrder(id, { signal }), id)
  // The order as returned by "Cancel order", so the page updates without a reload
  const [changed, setChanged] = useState(null)
  const order = changed?._id === loaded?._id ? changed : loaded
  const [confirming, setConfirming] = useState(false)
  const [cancelling, setCancelling] = useState(false)

  async function confirmCancel() {
    setCancelling(true)
    try {
      setChanged(await cancelMyOrder(order._id))
      notify.success('Your order is cancelled. Nothing is due.')
    } catch (err) {
      notify.error(err.message, { id: 'cancel-error' })
      // The shop may have started packing it meanwhile: show the latest status
      if (err.status === 409) retry()
    } finally {
      setCancelling(false)
      setConfirming(false)
    }
  }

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
      {justPlaced && order.status !== 'cancelled' && (
        <div className="mb-8 flex flex-wrap gap-4 rounded-2xl border border-leaf/30 bg-leaf/10 p-5 sm:flex-nowrap sm:items-center">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-leaf text-white">
            <CheckIcon />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-xl font-semibold">Thank you, your order is placed</p>
            <p className="mt-1 text-sm text-ink-soft">
              We’ll call {address.phone} before delivery. Please keep {formatLKR(order.totalAmount)} ready in cash.
            </p>
          </div>
          <InvoiceButton orderId={order._id} variant="solid" className="w-full sm:w-auto" />
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-title font-medium">Order {orderNumber(order._id)}</h1>
            <OrderStatus status={order.status} />
          </div>
          <p className="mt-1 text-ink-soft">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {/* Customers can cancel until the shop starts packing */}
          {order.status === 'pending' && (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-line px-5 text-sm font-medium text-red-700 transition-colors hover:border-red-200 hover:bg-red-50"
            >
              Cancel order
            </button>
          )}
          {/* Right after checkout the banner above has the button instead */}
          {(!justPlaced || order.status === 'cancelled') && <InvoiceButton orderId={order._id} />}
        </div>
      </div>

      <OrderTracker order={order} />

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
          className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-sm font-medium transition-colors hover:bg-sand"
        >
          All my orders
        </Link>
        <Link
          to="/"
          className="inline-flex min-h-11 items-center rounded-full bg-clay px-5 text-sm font-medium text-white transition-colors hover:bg-clay-dark"
        >
          Keep shopping
        </Link>
      </div>
      <ConfirmDialog
        open={confirming}
        title={`Cancel order ${orderNumber(order._id)}?`}
        confirmLabel="Cancel order"
        busy={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setConfirming(false)}
      >
        The pieces go back to the shop and nothing is due. This can’t be undone, but you can always order again.
      </ConfirmDialog>
    </section>
  )
}
