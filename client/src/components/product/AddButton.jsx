import { useEffect, useState } from 'react'
import { useCart } from '../../context/CartContext.jsx'
import { useCartUI } from '../../context/CartUIContext.jsx'
import { CheckIcon, PlusIcon } from '../Icons.jsx'

// "+ Add" button for product cards and rows. Shows "Added" for a moment.
// roundOnPhones: a round + button below 640px (label kept for screen readers).
export default function AddButton({ product, roundOnPhones = false }) {
  const { addToCart } = useCart()
  const { notifyAdded } = useCartUI()
  const [added, setAdded] = useState(false)
  const outOfStock = product.stock <= 0

  useEffect(() => {
    if (!added) return
    const timer = setTimeout(() => setAdded(false), 1500)
    return () => clearTimeout(timer)
  }, [added])

  function handleAdd() {
    addToCart(product, 1)
    notifyAdded(product, 1)
    setAdded(true)
  }

  const round = roundOnPhones && !outOfStock
  return (
    <button
      type="button"
      onClick={handleAdd}
      disabled={outOfStock}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border text-sm font-medium transition-[background-color,color,border-color,transform] duration-200 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:active:scale-100 ${
        round ? 'size-11 sm:size-auto sm:min-h-10 sm:px-4' : 'min-h-10 px-4'
      } ${added ? 'border-leaf bg-leaf text-white' : 'border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-cream'}`}
    >
      {added ? <CheckIcon className="size-4" /> : !outOfStock && <PlusIcon className="size-4" />}
      <span className={round ? 'sr-only sm:not-sr-only' : ''}>{outOfStock ? 'Sold out' : added ? 'Added' : 'Add'}</span>
      <span className="sr-only"> {product.name} to cart</span>
    </button>
  )
}
