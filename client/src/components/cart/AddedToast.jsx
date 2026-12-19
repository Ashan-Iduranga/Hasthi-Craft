import { useEffect, useState } from 'react'
import * as m from 'motion/react-m'
import { AnimatePresence } from 'motion/react'
import { useCartUI } from '../../context/CartUIContext.jsx'
import ProductImage from '../ProductImage.jsx'
import { CheckIcon, CloseIcon } from '../Icons.jsx'

const SHOW_MS = 4500

// "Added to your cart" message at the bottom of the screen. It doesn't take
// keyboard focus; screen readers hear it through the live region. It stays
// while the pointer or focus is on it.
export default function AddedToast() {
  const { added, dismissAdded, forgetStaleAdded, openCart } = useCartUI()
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (!added || paused) return
    const timer = setTimeout(dismissAdded, SHOW_MS)
    return () => clearTimeout(timer)
  }, [added, paused, dismissAdded])

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center p-4 sm:justify-end sm:p-6"
    >
      <AnimatePresence onExitComplete={forgetStaleAdded}>
        {added && (
          <m.div
            key={added.id}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl sm:gap-4 bg-ink p-3 pr-2 text-cream shadow-xl shadow-ink/30"
          >
            <ProductImage src={added.product.image} alt="" className="size-14 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide whitespace-nowrap text-[#a9c7a5] uppercase">
                <CheckIcon className="size-4 shrink-0" /> Added<span className="hidden sm:inline">&nbsp;to cart</span>
              </p>
              <p className="truncate text-sm">
                {added.quantity > 1 && <span className="tabular-nums">{added.quantity} × </span>}
                {added.product.name}
              </p>
            </div>
            <button
              type="button"
              onClick={openCart}
              className="min-h-11 shrink-0 cursor-pointer rounded-full bg-cream px-4 text-sm font-medium text-ink transition-colors hover:bg-white"
            >
              View cart
            </button>
            <button
              type="button"
              onClick={dismissAdded}
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-cream/70 hover:bg-white/10 hover:text-cream"
            >
              <CloseIcon className="size-5" />
              <span className="sr-only">Dismiss</span>
            </button>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}
