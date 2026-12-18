import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useCart } from '../context/CartContext.jsx'
import { formatLKR } from '../utils/format.js'
import { FREE_SHIPPING_THRESHOLD, shippingFor } from '../utils/shipping.js'
import ProductImage from '../components/ProductImage.jsx'
import QuantityStepper from '../components/QuantityStepper.jsx'
import { CartIcon } from '../components/Icons.jsx'

export default function Cart() {
  const { items, itemCount, subtotal, updateQuantity, removeFromCart, addToCart } = useCart()
  // The last removed item, so it can be put back with "Undo"
  const [removed, setRemoved] = useState(null)

  useEffect(() => {
    if (!removed) return
    const timer = setTimeout(() => setRemoved(null), 6000)
    return () => clearTimeout(timer)
  }, [removed])

  function handleRemove(item) {
    removeFromCart(item._id)
    setRemoved(item)
  }

  function undoRemove() {
    addToCart(removed, removed.quantity)
    setRemoved(null)
  }

  const undoBar = (
    <div aria-live="polite" className="min-h-0">
      {removed && (
        <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-sand px-4 py-3 text-sm">
          Removed {removed.name}.
          <button
            type="button"
            onClick={undoRemove}
            className="cursor-pointer font-medium text-clay underline underline-offset-4"
          >
            Undo
          </button>
        </p>
      )}
    </div>
  )

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">Your cart</h1>
        {undoBar}
        <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-14">
          <CartIcon className="size-10 text-ink-soft" />
          <p className="mt-4 text-lg font-medium">Your cart is empty</p>
          <p className="mt-1 text-ink-soft">Masks, brass lamps and handloom are waiting in the shop.</p>
          <Link
            to="/"
            className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-clay px-6 text-sm font-medium text-white transition-colors hover:bg-clay-dark"
          >
            Start shopping
          </Link>
        </div>
      </section>
    )
  }

  const shipping = shippingFor(subtotal)
  const toFreeShipping = FREE_SHIPPING_THRESHOLD - subtotal

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">Your cart</h1>
      <p className="mt-1 text-ink-soft">
        {itemCount} {itemCount === 1 ? 'item' : 'items'}
      </p>
      {undoBar}

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem] lg:items-start">
        <ul className="divide-y divide-line border-y border-line">
          {items.map((item) => (
            <li key={item._id} className="flex gap-4 py-5 sm:gap-6">
              <Link to={`/products/${item.slug}`} className="shrink-0 overflow-hidden rounded-lg bg-sand">
                <ProductImage src={item.image} alt="" className="size-20 sm:size-28" />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h2 className="font-display text-lg leading-snug font-semibold">
                    <Link to={`/products/${item.slug}`} className="hover:text-clay-dark">
                      {item.name}
                    </Link>
                  </h2>
                  <p className="mt-0.5 text-sm text-ink-soft tabular-nums">{formatLKR(item.price)} each</p>
                  {item.quantity >= item.stock && (
                    <p className="mt-1 text-sm text-clay-dark">That’s all we have in stock.</p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <p className="font-semibold tabular-nums sm:order-first">
                    {formatLKR(item.price * item.quantity)}
                  </p>
                  <div className="flex items-center gap-2">
                    <QuantityStepper
                      size="sm"
                      value={item.quantity}
                      max={Math.max(item.stock, 1)}
                      label={`Quantity of ${item.name}`}
                      onChange={(qty) => updateQuantity(item._id, qty)}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemove(item)}
                      className="min-h-10 cursor-pointer rounded-lg px-2 text-sm text-ink-soft underline underline-offset-4 hover:text-red-700"
                    >
                      Remove<span className="sr-only"> {item.name}</span>
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* Summary */}
        <aside aria-labelledby="summary-heading" className="rounded-2xl bg-sand/60 p-6 lg:sticky lg:top-24">
          <h2 id="summary-heading" className="font-display text-xl font-semibold">
            Order summary
          </h2>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Subtotal</dt>
              <dd className="tabular-nums">{formatLKR(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Delivery</dt>
              <dd className="tabular-nums">{shipping === 0 ? 'Free' : formatLKR(shipping)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatLKR(subtotal + shipping)}</dd>
            </div>
          </dl>

          {toFreeShipping > 0 && (
            <p className="mt-4 text-sm text-ink-soft">
              Add {formatLKR(toFreeShipping)} more for free delivery.
            </p>
          )}

          <Link
            to="/checkout"
            className="mt-6 flex min-h-12 w-full items-center justify-center rounded-lg bg-clay px-6 text-base font-medium text-white transition-colors hover:bg-clay-dark"
          >
            Go to checkout
          </Link>
          <p className="mt-3 text-center text-sm text-ink-soft">Pay with cash when it arrives.</p>
          <Link
            to="/"
            className="mt-4 block text-center text-sm font-medium text-clay underline underline-offset-4"
          >
            Continue shopping
          </Link>
        </aside>
      </div>
    </section>
  )
}
