import { useEffect, useId, useRef } from 'react'
import { Link } from 'react-router'
import * as m from 'motion/react-m'
import { AnimatePresence } from 'motion/react'
import { useCart } from '../../context/CartContext.jsx'
import { useCartUI } from '../../context/CartUIContext.jsx'
import { formatLKR } from '../../utils/format.js'
import { FREE_SHIPPING_THRESHOLD } from '../../utils/shipping.js'
import ProductImage from '../ProductImage.jsx'
import QuantityStepper from '../QuantityStepper.jsx'
import { CartIcon, CloseIcon } from '../Icons.jsx'

const EASE = [0.22, 1, 0.36, 1]

// The cart as a panel on the right. Built on the native <dialog>, which keeps
// keyboard focus inside, closes on Escape and returns focus to the cart button.
// The dialog is closed only after the slide-out animation finishes.
export default function CartDrawer() {
  const { drawerOpen, closeCart } = useCartUI()
  const { items, itemCount, subtotal, updateQuantity, removeFromCart } = useCart()
  const dialogRef = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (drawerOpen && !dialog.open) dialog.showModal()
    // Stop the page behind from scrolling while the panel is open
    document.documentElement.classList.toggle('overflow-hidden', drawerOpen)
  }, [drawerOpen])

  const toFreeShipping = FREE_SHIPPING_THRESHOLD - subtotal
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100))

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(e) => {
        // Escape: close through state so the slide-out plays
        e.preventDefault()
        closeCart()
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-transparent"
    >
      <AnimatePresence
        onExitComplete={() => {
          dialogRef.current?.close()
          closeCart() // also forget it when it closed because the page changed
          // The dialog returns focus to whatever opened it. If that's gone (the
          // "added" message), put focus on the header cart button instead.
          if (document.activeElement === document.body) {
            document.querySelector('header [aria-haspopup="dialog"]')?.focus()
          }
        }}
      >
        {drawerOpen && (
          <div className="relative size-full">
            {/* Dark layer over the page; clicking it closes the panel */}
            <m.div
              key="scrim"
              aria-hidden="true"
              onClick={closeCart}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 bg-ink/45"
            />
            <m.section
              key="panel"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%', transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
              transition={{ duration: 0.38, ease: EASE }}
              className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-cream shadow-2xl shadow-ink/30"
            >
              <header className="flex items-center justify-between border-b border-line px-6 py-5">
                <h2 id={titleId} className="font-display text-2xl font-medium">
                  Your cart{' '}
                  <span className="font-sans text-base text-ink-soft tabular-nums">({itemCount})</span>
                </h2>
                <button
                  type="button"
                  onClick={closeCart}
                  className="-mr-2 flex size-11 cursor-pointer items-center justify-center rounded-full text-ink-soft hover:bg-sand hover:text-ink"
                >
                  <CloseIcon />
                  <span className="sr-only">Close cart</span>
                </button>
              </header>

              {items.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                  <span className="flex size-16 items-center justify-center rounded-full bg-sand text-clay">
                    <CartIcon className="size-7" />
                  </span>
                  <p className="mt-5 font-display text-xl">Your cart is empty</p>
                  <p className="mt-1 text-sm text-ink-soft">Masks, brass lamps and handloom are waiting.</p>
                  <Link to="/#shop" onClick={closeCart} className="btn btn-primary mt-6">
                    Start shopping
                  </Link>
                </div>
              ) : (
                <>
                  {/* How close the order is to free delivery */}
                  <div className="border-b border-line px-6 py-4 text-sm">
                    <p className="text-ink-soft">
                      {toFreeShipping > 0 ? (
                        <>
                          Add <span className="font-semibold text-ink">{formatLKR(toFreeShipping)}</span> more
                          for free delivery.
                        </>
                      ) : (
                        <span className="font-medium text-leaf">Your order gets free delivery.</span>
                      )}
                    </p>
                    <div
                      role="progressbar"
                      aria-label="Progress to free delivery"
                      aria-valuenow={progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="mt-2 h-1.5 overflow-hidden rounded-full bg-sand"
                    >
                      <div
                        className="h-full origin-left rounded-full bg-clay transition-transform duration-500"
                        style={{ transform: `scaleX(${progress / 100})` }}
                      />
                    </div>
                  </div>

                  <ul className="flex-1 divide-y divide-line overflow-y-auto overscroll-contain px-6">
                    {items.map((item) => (
                      <li key={item._id} className="flex gap-4 py-5">
                        <Link
                          to={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="shrink-0 self-start overflow-hidden rounded-xl bg-sand"
                        >
                          <ProductImage src={item.image} alt="" loading="lazy" className="size-20" />
                        </Link>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-3">
                            <Link
                              to={`/products/${item.slug}`}
                              onClick={closeCart}
                              className="font-display text-lg leading-snug hover:text-clay-dark"
                            >
                              {item.name}
                            </Link>
                            <p className="shrink-0 text-sm font-semibold tabular-nums">
                              {formatLKR(item.price * item.quantity)}
                            </p>
                          </div>
                          <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                            <QuantityStepper
                              size="sm"
                              value={item.quantity}
                              max={Math.max(item.stock, 1)}
                              label={`Quantity of ${item.name}`}
                              onChange={(qty) => updateQuantity(item._id, qty)}
                            />
                            <button
                              type="button"
                              onClick={() => removeFromCart(item._id)}
                              className="min-h-10 cursor-pointer px-1 text-sm text-ink-soft underline underline-offset-4 hover:text-red-700"
                            >
                              Remove<span className="sr-only"> {item.name}</span>
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <footer className="border-t border-line bg-paper px-6 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                    <div className="flex items-baseline justify-between">
                      <span className="text-ink-soft">Subtotal</span>
                      <span className="text-lg font-semibold tabular-nums">{formatLKR(subtotal)}</span>
                    </div>
                    <p className="mt-1 text-xs text-ink-soft">Delivery is added at checkout. Pay in cash at your door.</p>
                    <div className="mt-4 grid gap-2">
                      <Link to="/checkout" onClick={closeCart} className="btn btn-primary w-full">
                        Go to checkout
                      </Link>
                      <Link to="/cart" onClick={closeCart} className="btn btn-outline w-full">
                        View full cart
                      </Link>
                    </div>
                  </footer>
                </>
              )}
            </m.section>
          </div>
        )}
      </AnimatePresence>
    </dialog>
  )
}
