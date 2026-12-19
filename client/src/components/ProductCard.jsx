import { Link } from 'react-router'
import { formatLKR } from '../utils/format.js'
import { StarIcon } from './Icons.jsx'
import AddButton from './product/AddButton.jsx'
import SaveButton from './wishlist/SaveButton.jsx'

const PLACEHOLDER = '/images/placeholder.svg'

export default function ProductCard({ product, imageLoading = 'lazy' }) {
  const outOfStock = product.stock <= 0
  const lowStock = !outOfStock && product.stock <= 10

  return (
    <article className="group relative flex h-full flex-col">
      {/* Outside the link: a button can't sit inside a link */}
      <SaveButton product={product} className="absolute top-3 right-3 z-10" />
      <Link to={`/products/${product.slug}`} className="block rounded-2xl">
        <div className="relative overflow-hidden rounded-2xl bg-sand">
          {(lowStock || outOfStock) && (
            <span className="absolute top-3 left-3 z-10 rounded-full bg-cream/95 px-3 py-1 text-xs font-medium text-clay-dark">
              {outOfStock ? 'Sold out' : `Only ${product.stock} left`}
            </span>
          )}
          <img
            src={product.image || PLACEHOLDER}
            alt={product.name}
            width="800"
            height="1000"
            loading={imageLoading}
            onError={(e) => {
              // Missing photo: fall back to the placeholder once
              if (!e.currentTarget.src.endsWith(PLACEHOLDER)) e.currentTarget.src = PLACEHOLDER
            }}
            className="aspect-[4/5] w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] motion-reduce:transition-none"
          />
        </div>
        <p className="mt-3 truncate text-[0.65rem] font-semibold tracking-[0.12em] text-ink-soft uppercase sm:mt-4 sm:text-[0.7rem] sm:tracking-[0.18em]">
          {product.origin}
        </p>
        <h3 className="mt-1 line-clamp-2 font-display text-[1.05rem] leading-snug font-medium text-ink transition-colors group-hover:text-clay-dark sm:mt-1.5 sm:text-xl">
          {product.name}
        </h3>
      </Link>

      <div className="mt-1.5 flex items-center gap-1 text-xs text-ink-soft sm:text-sm">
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

      <div className="mt-auto flex items-center justify-between gap-2 pt-3 sm:gap-3 sm:pt-4">
        <p className="text-sm font-semibold tabular-nums sm:text-base">{formatLKR(product.price)}</p>
        <AddButton product={product} roundOnPhones />
      </div>
    </article>
  )
}
