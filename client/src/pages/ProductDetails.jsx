import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { getProduct, getProducts } from '../api/client.js'
import { useCart } from '../context/CartContext.jsx'
import useFetch from '../hooks/useFetch.js'
import { categoryLabel } from '../data/categories.js'
import { formatLKR } from '../utils/format.js'
import { FREE_SHIPPING_THRESHOLD } from '../utils/shipping.js'
import ErrorMessage from '../components/ErrorMessage.jsx'
import ProductGrid from '../components/ProductGrid.jsx'
import ProductImage from '../components/ProductImage.jsx'
import QuantityStepper from '../components/QuantityStepper.jsx'
import { CheckIcon, ChevronRightIcon, HandIcon, TruckIcon } from '../components/Icons.jsx'
import ReviewsSection from '../components/reviews/ReviewsSection.jsx'
import SaveButton from '../components/wishlist/SaveButton.jsx'
import { Stars } from '../components/reviews/Stars.jsx'

export default function ProductDetails() {
  const { slug } = useParams()
  const { status, data: product, error, retry } = useFetch((signal) => getProduct(slug, { signal }), slug)

  if (status === 'loading') return <DetailsSkeleton />

  if (status === 'error') {
    const notFound = error.status === 404
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <ErrorMessage
          title={notFound ? 'We couldn’t find that product' : 'We couldn’t load this product'}
          message={notFound ? 'It may have been removed, or the link may be wrong.' : error.message}
          onRetry={notFound ? undefined : retry}
        />
        <p className="mt-6 text-center">
          <Link to="/" className="text-sm font-medium text-clay underline underline-offset-4">
            Back to the shop
          </Link>
        </p>
      </div>
    )
  }

  // key={_id} resets the quantity picker when moving to another product
  return <ProductView key={product._id} product={product} />
}

function ProductView({ product }) {
  const { addToCart, quantityOf } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  // Updated by the reviews section when a review is added, edited or deleted
  const [rating, setRating] = useState({ average: product.rating, count: product.numReviews })

  const inCart = quantityOf(product._id)
  const canAdd = Math.max(product.stock - inCart, 0)
  const soldOut = product.stock <= 0

  // Hide the "Added" message after a few seconds
  useEffect(() => {
    if (!added) return
    const timer = setTimeout(() => setAdded(false), 4000)
    return () => clearTimeout(timer)
  }, [added])

  function handleAdd() {
    addToCart(product, Math.min(quantity, canAdd))
    setQuantity(1)
    setAdded(true)
  }

  const category = categoryLabel(product.category)

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-soft">
            <li>
              <Link to="/" className="hover:text-ink hover:underline">
                Shop
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRightIcon className="size-3.5" />
            </li>
            <li>
              <Link to={`/?category=${product.category}`} className="hover:text-ink hover:underline">
                {category}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRightIcon className="size-3.5" />
            </li>
            <li aria-current="page" className="text-ink">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="mt-6 grid gap-8 md:grid-cols-2 lg:gap-14">
          <div className="overflow-hidden rounded-2xl bg-sand">
            <ProductImage src={product.image} alt={product.name} className="w-full" />
          </div>

          <div className="flex flex-col">
            <p className="text-sm font-medium tracking-wide text-clay uppercase">
              {product.origin ? `Made in ${product.origin}` : category}
            </p>
            <h1 className="mt-2 font-display text-3xl leading-tight font-semibold sm:text-4xl">
              {product.name}
            </h1>

            <a
              href="#reviews"
              className="mt-3 flex w-fit items-center gap-2 text-sm text-ink-soft underline-offset-4 hover:text-ink hover:underline"
            >
              {rating.count > 0 ? (
                <>
                  <Stars rating={rating.average} />
                  <span>
                    {rating.average.toFixed(1)} · {rating.count} {rating.count === 1 ? 'review' : 'reviews'}
                  </span>
                </>
              ) : (
                'No reviews yet. Write the first one'
              )}
            </a>

            <p className="mt-5 text-3xl font-semibold tabular-nums">{formatLKR(product.price)}</p>

            <StockNote stock={product.stock} />

            <p className="mt-6 max-w-prose leading-relaxed text-ink-soft">{product.description}</p>

            {/* Buy box */}
            <div className="mt-8 border-t border-line pt-6">
              {soldOut ? (
                <p className="rounded-lg bg-sand px-4 py-3 text-sm font-medium">
                  This piece is sold out for now. Check back soon.
                </p>
              ) : canAdd === 0 ? (
                <p className="rounded-lg bg-sand px-4 py-3 text-sm">
                  All {product.stock} available pieces are already in your{' '}
                  <Link to="/cart" className="font-medium text-clay underline underline-offset-4">
                    cart
                  </Link>
                  .
                </p>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <QuantityStepper value={Math.min(quantity, canAdd)} onChange={setQuantity} max={canAdd} />
                  <button
                    type="button"
                    onClick={handleAdd}
                    className="min-h-11 flex-1 cursor-pointer rounded-lg bg-clay px-6 text-base font-medium text-white transition-colors hover:bg-clay-dark active:scale-[0.98] sm:flex-none"
                  >
                    Add to cart
                  </button>
                </div>
              )}

              {/* Confirmation, read out by screen readers */}
              <div aria-live="polite" className="mt-3 min-h-6 text-sm">
                {added && (
                  <p className="flex items-center gap-2 text-leaf">
                    <CheckIcon className="size-4" />
                    Added to your cart.
                    <Link to="/cart" className="font-medium text-clay underline underline-offset-4">
                      View cart
                    </Link>
                  </p>
                )}
                {!added && inCart > 0 && canAdd > 0 && (
                  <p className="text-ink-soft">You have {inCart} in your cart.</p>
                )}
              </div>
            </div>

            <SaveButton product={product} variant="full" className="mt-1" />

            <ul className="mt-4 space-y-3 rounded-xl bg-sand/60 p-5 text-sm text-ink-soft">
              <li className="flex gap-3">
                <HandIcon className="size-5 shrink-0 text-clay" />
                Handmade, so each piece is slightly different from the photo.
              </li>
              <li className="flex gap-3">
                <TruckIcon className="size-5 shrink-0 text-clay" />
                Island-wide delivery with cash on delivery. Free on orders over{' '}
                {formatLKR(FREE_SHIPPING_THRESHOLD)}.
              </li>
            </ul>
          </div>
        </div>
      </div>

      <ReviewsSection
        slug={product.slug}
        onSummary={(summary) => setRating({ average: summary.average, count: summary.count })}
      />

      <RelatedProducts category={product.category} excludeId={product._id} />
    </>
  )
}

function StockNote({ stock }) {
  if (stock <= 0) return <p className="mt-2 text-sm font-medium text-red-700">Sold out</p>
  if (stock <= 10) return <p className="mt-2 text-sm font-medium text-clay-dark">Only {stock} left</p>
  return (
    <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-leaf">
      <CheckIcon className="size-4" /> In stock
    </p>
  )
}

// "More from this category": up to 4 other products
function RelatedProducts({ category, excludeId }) {
  const { status, data } = useFetch((signal) => getProducts({ category }, { signal }), category)
  const related = (data ?? []).filter((p) => p._id !== excludeId).slice(0, 4)
  if (status !== 'success' || related.length === 0) return null

  return (
    <section aria-labelledby="related-heading" className="border-t border-line bg-sand/40">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 id="related-heading" className="font-display text-2xl font-semibold">
          More {categoryLabel(category).toLowerCase()}
        </h2>
        <div className="mt-6">
          <ProductGrid products={related} />
        </div>
      </div>
    </section>
  )
}

function DetailsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading product"
      className="mx-auto grid max-w-7xl animate-pulse gap-8 px-4 py-14 sm:px-6 md:grid-cols-2 lg:gap-14 lg:px-8 motion-reduce:animate-none"
    >
      <div className="aspect-square rounded-2xl bg-sand" />
      <div>
        <div className="h-4 w-1/3 rounded bg-sand" />
        <div className="mt-3 h-9 w-3/4 rounded bg-sand" />
        <div className="mt-6 h-8 w-1/4 rounded bg-sand" />
        <div className="mt-8 space-y-2">
          <div className="h-4 rounded bg-sand" />
          <div className="h-4 rounded bg-sand" />
          <div className="h-4 w-2/3 rounded bg-sand" />
        </div>
        <div className="mt-8 h-11 w-1/2 rounded-lg bg-sand" />
      </div>
    </div>
  )
}
