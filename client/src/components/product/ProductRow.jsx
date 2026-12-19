import { Link } from 'react-router'
import { formatLKR } from '../../utils/format.js'
import ProductImage from '../ProductImage.jsx'
import SaveButton from '../wishlist/SaveButton.jsx'
import { Stars } from '../reviews/Stars.jsx'
import AddButton from './AddButton.jsx'

// One product as a row (list view): photo beside the details, for comparing quickly
export default function ProductRow({ product }) {
  const outOfStock = product.stock <= 0
  const lowStock = !outOfStock && product.stock <= 10

  return (
    <article className="group flex gap-4 py-5 sm:gap-6">
      <Link to={`/products/${product.slug}`} tabIndex={-1} aria-hidden="true" className="shrink-0 self-start">
        <span className="block w-28 overflow-hidden rounded-2xl bg-sand sm:w-40">
          <ProductImage
            src={product.image}
            alt=""
            loading="lazy"
            className="w-full transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none"
          />
        </span>
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[0.65rem] font-semibold tracking-[0.14em] text-ink-soft uppercase sm:text-[0.7rem]">
              {product.origin}
            </p>
            <h3 className="mt-1 font-display text-lg leading-snug font-medium sm:text-xl">
              <Link to={`/products/${product.slug}`} className="hover:text-clay-dark">
                {product.name}
              </Link>
            </h3>
          </div>
          <SaveButton product={product} className="-mt-1 shrink-0" />
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-soft sm:text-sm">
          {product.numReviews > 0 ? (
            <span className="flex items-center gap-1.5">
              <Stars rating={product.rating} className="size-3.5" />
              <span>({product.numReviews})</span>
            </span>
          ) : (
            <span>No reviews yet</span>
          )}
          {(lowStock || outOfStock) && (
            <span className="font-medium text-clay-dark">{outOfStock ? 'Sold out' : `Only ${product.stock} left`}</span>
          )}
        </div>

        <p className="mt-2 line-clamp-2 hidden max-w-prose text-sm leading-relaxed text-ink-soft md:block">
          {product.description}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <p className="text-base font-semibold tabular-nums">{formatLKR(product.price)}</p>
          <AddButton product={product} />
        </div>
      </div>
    </article>
  )
}
