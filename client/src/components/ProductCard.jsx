import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useCart } from '../context/CartContext.jsx'
import { formatLKR } from '../utils/format.js'
import { StarIcon } from './Icons.jsx'
import SaveButton from './wishlist/SaveButton.jsx'

const PLACEHOLDER = '/images/placeholder.svg'

export default function ProductCard({ product }) {
  const { addToCart } = useCart()
  const [added, setAdded] = useState(false)
  const outOfStock = product.stock <= 0
  const lowStock = !outOfStock && product.stock <= 10

  // Show "Added" for a moment after clicking, then go back to normal
  useEffect(() => {
    if (!added) return
    const timer = setTimeout(() => setAdded(false), 1500)
    return () => clearTimeout(timer)
  }, [added])

  function handleAdd() {
    addToCart(product, 1)
    setAdded(true)
  }

  return (
    <article className="group relative flex h-full flex-col">
      {/* Outside the link: a button can't sit inside a link */}
      <SaveButton product={product} className="absolute top-2 right-2 z-10" />
      <Link to={`/products/${product.slug}`} className="block rounded-xl">
        <div className="relative overflow-hidden rounded-xl bg-sand">
          {lowStock && (
            <span className="absolute top-2 left-2 z-10 rounded-full bg-cream px-2.5 py-1 text-xs font-medium text-clay-dark">
              Only {product.stock} left
            </span>
          )}
          <img
            src={product.image || PLACEHOLDER}
            alt={product.name}
            width="800"
            height="800"
            loading="lazy"
            onError={(e) => {
              // Real photos are not added yet: fall back to the placeholder once
              if (!e.currentTarget.src.endsWith(PLACEHOLDER)) e.currentTarget.src = PLACEHOLDER
            }}
            className="aspect-square w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>
        <p className="mt-3 text-xs font-medium tracking-wide text-ink-soft uppercase">
          {product.origin}
        </p>
        <h3 className="mt-1 font-display text-lg leading-snug font-semibold text-ink group-hover:text-clay-dark">
          {product.name}
        </h3>
      </Link>

      <div className="mt-1 flex items-center gap-1 text-sm text-ink-soft">
        {product.numReviews > 0 ? (
          <>
            <StarIcon className="size-4 text-brass" />
            <span>
              <span className="sr-only">Rated </span>
              {product.rating.toFixed(1)}
              <span className="sr-only"> out of 5,</span> ({product.numReviews}
              <span className="sr-only"> {product.numReviews === 1 ? 'review' : 'reviews'}</span>)
            </span>
          </>
        ) : (
          <span>No reviews yet</span>
        )}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 pt-3">
        <p className="text-base font-semibold tabular-nums">{formatLKR(product.price)}</p>
        <button
          type="button"
          onClick={handleAdd}
          disabled={outOfStock}
          className="min-h-11 cursor-pointer rounded-lg bg-clay px-4 text-sm font-medium text-white transition-colors hover:bg-clay-dark active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {outOfStock ? 'Sold out' : added ? 'Added ✓' : 'Add to cart'}
          <span className="sr-only"> {product.name}</span>
        </button>
      </div>
    </article>
  )
}
