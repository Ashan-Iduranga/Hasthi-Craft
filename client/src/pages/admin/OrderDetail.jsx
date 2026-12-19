import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { getAdminOrder, updateOrderStatus } from '../../api/client.js'
import useFetch from '../../hooks/useFetch.js'
import { formatLKR } from '../../utils/format.js'
import { ADMIN_STATUS_LABELS, NEXT_STATUS, STATUS_ACTIONS } from '../../data/orderStatus.js'
import ErrorMessage from '../../components/ErrorMessage.jsx'
import Spinner from '../../components/Spinner.jsx'
import ProductImage from '../../components/ProductImage.jsx'
import ConfirmDialog from '../../components/ConfirmDialog.jsx'
import Notice from '../../components/Notice.jsx'
import InvoiceButton from '../../components/InvoiceButton.jsx'
import OrderStatus, { formatDate, orderNumber } from '../../components/OrderStatus.jsx'

const dateTime = new Intl.DateTimeFormat('en-LK', { dateStyle: 'medium', timeStyle: 'short' })

function StatusPanel({ order, onChanged }) {
  const [busy, setBusy] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [notice, setNotice] = useState({ message: '', tone: 'success' })
  const next = NEXT_STATUS[order.status]
  const forward = next.filter((status) => status !== 'cancelled')
  const canCancel = next.includes('cancelled')

  async function change(status) {
    setBusy(true)
    try {
      const updated = await updateOrderStatus(order._id, status)
      setNotice({
        message:
          status === 'cancelled'
            ? 'Order cancelled. Its items are back in stock.'
            : `Order marked as ${ADMIN_STATUS_LABELS[status].toLowerCase()}.`,
        tone: 'success',
      })
      onChanged(updated)
    } catch (err) {
      setNotice({ message: err.message, tone: 'error' })
    } finally {
      setBusy(false)
      setConfirmCancel(false)
    }
  }

  return (
    <section aria-labelledby="status-heading" className="rounded-xl border border-line bg-white p-5">
      <h2 id="status-heading" className="font-semibold">Order status</h2>
      <div className="mt-3">
        <Notice message={notice.message} tone={notice.tone} />
      </div>
      <p className="text-sm text-ink-soft">
        Now: <OrderStatus status={order.status} label={ADMIN_STATUS_LABELS[order.status]} />
      </p>

      {next.length === 0 ? (
        <p className="mt-4 text-sm text-ink-soft">
          This order is {order.status}. Its status can’t change any more.
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {forward.map((status) => (
            <button
              key={status}
              type="button"
              disabled={busy}
              onClick={() => change(status)}
              className="flex min-h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-clay px-5 text-sm font-medium text-white transition-colors hover:bg-clay-dark disabled:cursor-wait disabled:opacity-70"
            >
              {busy ? 'Saving…' : STATUS_ACTIONS[status]}
            </button>
          ))}
          {canCancel && (
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmCancel(true)}
              className="flex min-h-11 w-full cursor-pointer items-center justify-center rounded-lg border border-red-200 px-5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:cursor-wait disabled:opacity-50"
            >
              Cancel order
            </button>
          )}
          <p className="text-xs leading-relaxed text-ink-soft">
            Orders go pending → processing → shipped → delivered. They can be cancelled until they’re shipped.
          </p>
        </div>
      )}

      <ConfirmDialog
        open={confirmCancel}
        title={`Cancel order ${orderNumber(order._id)}?`}
        confirmLabel="Cancel order"
        busy={busy}
        onConfirm={() => change('cancelled')}
        onCancel={() => setConfirmCancel(false)}
      >
        The items go back into stock and the customer sees the order as cancelled. This can’t be undone.
      </ConfirmDialog>
    </section>
  )
}

export default function OrderDetail() {
  const { id } = useParams()
  const { status, data, error, retry } = useFetch((signal) => getAdminOrder(id, { signal }), id)
  // Status changes replace the loaded order without a reload
  const [updated, setUpdated] = useState(null)

  if (status === 'loading') return <Spinner label="Loading the order" />
  if (status === 'error') {
    return (
      <ErrorMessage
        title={error.status === 404 ? 'Order not found' : 'We couldn’t load this order'}
        message={error.status === 404 ? undefined : error.message}
        onRetry={error.status === 404 ? undefined : retry}
      />
    )
  }

  const order = updated?._id === data._id ? updated : data
  const address = order.shippingAddress

  return (
    <div>
      <Link to="/admin/orders" className="text-sm font-medium text-clay underline-offset-4 hover:underline">
        ← Back to orders
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-semibold">Order {orderNumber(order._id)}</h1>
        <OrderStatus status={order.status} label={ADMIN_STATUS_LABELS[order.status]} />
        <InvoiceButton orderId={order._id} admin className="sm:ml-auto" />
      </div>
      <p className="mt-1 text-sm text-ink-soft">
        Placed {dateTime.format(new Date(order.createdAt))}
        {order.updatedAt !== order.createdAt && ` · last changed ${formatDate(order.updatedAt)}`}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-8">
          <ul className="divide-y divide-line rounded-xl border border-line bg-white px-5">
            {order.items.map((item) => (
              <li key={item.product} className="flex items-center gap-4 py-4">
                <ProductImage src={item.image} alt="" className="size-14 shrink-0 rounded-lg bg-sand" />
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

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="text-sm">
              <h2 className="font-semibold">Customer</h2>
              <p className="mt-2 text-ink-soft">
                {order.user ? (
                  <>
                    {order.user.name}
                    <br />
                    <a href={`mailto:${order.user.email}`} className="underline underline-offset-4 hover:text-ink">
                      {order.user.email}
                    </a>
                  </>
                ) : (
                  'This account was deleted.'
                )}
              </p>
            </div>
            <div className="text-sm">
              <h2 className="font-semibold">Deliver to</h2>
              <address className="mt-2 leading-relaxed text-ink-soft not-italic">
                {address.fullName}
                <br />
                {address.line1}
                <br />
                {address.city} {address.postalCode}
                <br />
                <a href={`tel:${address.phone}`} className="underline underline-offset-4 hover:text-ink">
                  {address.phone}
                </a>
              </address>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <StatusPanel order={order} onChanged={setUpdated} />
          <dl className="space-y-3 rounded-xl bg-sand/60 p-5 text-sm">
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
        </div>
      </div>
    </div>
  )
}
