import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import * as m from 'motion/react-m'
import { AnimatePresence } from 'motion/react'
import { getProduct, getProducts } from '../api/client.js'
import { useCart } from '../context/CartContext.jsx'
import { useCartUI } from '../context/CartUIContext.jsx'
import useFetch from '../hooks/useFetch.js'
import { categoryLabel } from '../data/categories.js'
import { CRAFT_NOTES } from '../data/story.js'
import { formatLKR } from '../utils/format.js'
import { FREE_SHIPPING_THRESHOLD } from '../utils/shipping.js'
import { deliveryWindow } from '../utils/delivery.js'
import ErrorMessage from '../components/ErrorMessage.jsx'
import ProductCard from '../components/ProductCard.jsx'
import ProductImage from '../components/ProductImage.jsx'
import QuantityStepper from '../components/QuantityStepper.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import Reveal from '../components/Reveal.jsx'
import PhotoLightbox from '../components/product/PhotoLightbox.jsx'
import {
  ArrowRightIcon,
  BanknoteIcon,
  CalendarIcon,
  CheckIcon,
  ChevronRightIcon,
  HandIcon,
  TruckIcon,
  ZoomInIcon,
} from '../components/Icons.jsx'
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
  const { openCart } = useCartUI()
  const [quantity, setQuantity] = useState(1)
  const [zoomed, setZoomed] = useState(false)
  // Updated by the reviews section when a review is added, edited or deleted
  const [rating, setRating] = useState({ average: product.rating, count: product.numReviews })
  // Phones: the bottom bar appears once the main Add to cart button is off screen
  const buyBoxRef = useRef(null)
  const [buyBoxVisible, setBuyBoxVisible] = useState(true)

  const inCart = quantityOf(product._id)
  const canAdd = Math.max(product.stock - inCart, 0)
  const soldOut = product.stock <= 0
  const category = categoryLabel(product.category)
  const note = CRAFT_NOTES[product.category]
  const delivery = deliveryWindow()

  useEffect(() => {
    const box = buyBoxRef.current
    if (!box) return
    const observer = new IntersectionObserver(([entry]) => setBuyBoxVisible(entry.isIntersecting))
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  function handleAdd(amount = quantity) {
    addToCart(product, Math.min(amount, canAdd))
    setQuantity(1)
    // Show the cart panel with the new item in it
    openCart()
  }

  const showStickyBar = canAdd > 0 && !buyBoxVisible

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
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
              <Link to={`/?category=${product.category}#shop`} className="hover:text-ink hover:underline">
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

        <div className="mt-6 grid gap-10 md:grid-cols-2 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          {/* Photo: stays in view on wide screens while the details scroll */}
          <div className="md:sticky md:top-28 md:self-start">
            <div className="group relative overflow-hidden rounded-3xl bg-sand">
              <ProductImage src={product.image} alt={product.name} fetchPriority="high" className="w-full" />
              <button
                type="button"
                onClick={() => setZoomed(true)}
                className="absolute inset-0 flex cursor-zoom-in items-end justify-end p-4"
              >
                <span className="flex items-center gap-2 rounded-full bg-cream/90 px-4 py-2 text-sm font-medium text-ink shadow-sm backdrop-blur transition-transform group-hover:-translate-y-0.5">
                  <ZoomInIcon className="size-4" />
                  Enlarge photo
                </span>
              </button>
            </div>
          </div>

          <div className="flex flex-col">
            <p className="eyebrow">{product.origin ? `Made in ${product.origin}` : category}</p>
            <h1 className="mt-3 font-display text-title leading-[1.05] font-medium">{product.name}</h1>

            <a
              href="#reviews"
              className="mt-4 flex w-fit items-center gap-2 text-sm text-ink-soft underline-offset-4 hover:text-ink hover:underline"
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

            <div className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <p className="text-3xl font-semibold tabular-nums">{formatLKR(product.price)}</p>
              <StockNote stock={product.stock} />
            </div>

            <p className="mt-6 max-w-prose text-lg leading-relaxed text-ink-soft">{product.description}</p>

            {/* Buy box */}
            <div ref={buyBoxRef} className="mt-8">
              {soldOut ? (
                <p className="rounded-2xl bg-sand px-5 py-4 text-sm font-medium">
                  This piece is sold out for now. Check back soon.
                </p>
              ) : canAdd === 0 ? (
                <p className="rounded-2xl bg-sand px-5 py-4 text-sm">
                  All {product.stock} available pieces are already in your{' '}
                  <button
                    type="button"
                    onClick={openCart}
                    className="cursor-pointer font-medium text-clay underline underline-offset-4"
                  >
                    cart
                  </button>
                  .
                </p>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <QuantityStepper value={Math.min(quantity, canAdd)} onChange={setQuantity} max={canAdd} />
                  <button type="button" onClick={() => handleAdd()} className="btn btn-primary flex-1">
                    Add to cart · <span className="tabular-nums">{formatLKR(product.price * Math.min(quantity, canAdd))}</span>
                  </button>
                </div>
              )}
              {inCart > 0 && canAdd > 0 && (
                <p className="mt-3 text-sm text-ink-soft">You have {inCart} in your cart.</p>
              )}
              <SaveButton product={product} variant="full" className="mt-2" />
            </div>

            {/* Delivery and payment */}
            <ul className="mt-6 divide-y divide-line rounded-2xl border border-line bg-paper text-sm">
              <li className="flex gap-4 p-4">
                <CalendarIcon className="size-5 shrink-0 text-clay" />
                <span>
                  <span className="font-medium text-ink">
                    Order today, usually arrives {delivery.from} – {delivery.to}
                  </span>
                  <span className="block text-ink-soft">An estimate for island-wide delivery; remote areas can take longer.</span>
                </span>
              </li>
              <li className="flex gap-4 p-4">
                <TruckIcon className="size-5 shrink-0 text-clay" />
                <span className="text-ink-soft">
                  <span className="font-medium text-ink">Free delivery</span> on orders over{' '}
                  {formatLKR(FREE_SHIPPING_THRESHOLD)}.
                </span>
              </li>
              <li className="flex gap-4 p-4">
                <BanknoteIcon className="size-5 shrink-0 text-clay" />
                <span className="text-ink-soft">
                  <span className="font-medium text-ink">Cash on delivery.</span> Pay when it reaches your door.
                </span>
              </li>
              <li className="flex gap-4 p-4">
                <HandIcon className="size-5 shrink-0 text-clay" />
                <span className="text-ink-soft">Handmade, so each piece is a little different from the photo.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {note && <MadeIn note={note} origin={product.origin} />}

      <ReviewsSection
        slug={product.slug}
        onSummary={(summary) => setRating({ average: summary.average, count: summary.count })}
      />

      <AlsoLike product={product} />

      {/* Phones: Add to cart stays at the bottom of the screen */}
      <AnimatePresence>
        {showStickyBar && (
          <m.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%', transition: { duration: 0.15 } }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-cream/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden"
          >
            <div className="flex items-center gap-3">
              <ProductImage src={product.image} alt="" className="size-12 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{product.name}</p>
                <p className="text-sm tabular-nums text-ink-soft">{formatLKR(product.price)}</p>
              </div>
              <button type="button" onClick={() => handleAdd(1)} className="btn btn-primary min-h-11 px-5">
                Add to cart
              </button>
            </div>
          </m.div>
        )}
      </AnimatePresence>
      {/* Room at the bottom so the bar never covers the footer's last line */}
      {canAdd > 0 && <div aria-hidden="true" className="h-20 md:hidden" />}

      <PhotoLightbox open={zoomed} src={product.image} alt={product.name} onClose={() => setZoomed(false)} />
    </>
  )
}

function StockNote({ stock }) {
  if (stock <= 0) return <p className="text-sm font-medium text-red-700">Sold out</p>
  if (stock <= 10) return <p className="text-sm font-medium text-clay-dark">Only {stock} left</p>
  return (
    <p className="flex items-center gap-1.5 text-sm font-medium text-leaf">
      <CheckIcon className="size-4" /> In stock
    </p>
  )
}

// "Made in Ambalangoda": a few lines about the craft behind this piece
function MadeIn({ note, origin }) {
  return (
    <section aria-labelledby="made-in-title" className="bg-sand/60">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-[2fr_3fr] lg:gap-16 lg:px-8">
        <Reveal>
          <img
            src={note.photo}
            alt=""
            width="600"
            height="450"
            loading="lazy"
            className="aspect-[4/3] w-full rounded-3xl object-cover"
          />
        </Reveal>
        <div>
          <SectionHeading id="made-in-title" eyebrow={origin ? `Made in ${origin}` : 'About the craft'} title={note.title}>
            {note.text}
          </SectionHeading>
          <Link to="/#story" className="group mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-clay">
            <span className="underline-offset-4 group-hover:underline">Read our story</span>
            <ArrowRightIcon className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  )
}

// "You may also like": the same craft first, then featured pieces from other crafts
function AlsoLike({ product }) {
  const { status, data } = useFetch((signal) => getProducts({ sort: 'featured' }, { signal }), 'also-like')
  if (status !== 'success') return null
  const others = data.filter((p) => p._id !== product._id)
  const picks = [
    ...others.filter((p) => p.category === product.category),
    ...others.filter((p) => p.category !== product.category),
  ].slice(0, 4)
  if (picks.length === 0) return null

  return (
    <section aria-labelledby="also-like-title" className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
      <SectionHeading id="also-like-title" eyebrow="Keep browsing" title={<>You may also <em>like</em></>} />
      <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4">
        {picks.map((p, index) => (
          <Reveal as="li" key={p._id} delay={index * 0.06}>
            <ProductCard product={p} />
          </Reveal>
        ))}
      </ul>
    </section>
  )
}

function DetailsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading product"
      className="mx-auto grid max-w-7xl animate-pulse gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-8 motion-reduce:animate-none"
    >
      <div className="aspect-square rounded-3xl bg-sand" />
      <div>
        <div className="h-3 w-1/3 rounded bg-sand" />
        <div className="mt-4 h-12 w-3/4 rounded bg-sand" />
        <div className="mt-6 h-8 w-1/4 rounded bg-sand" />
        <div className="mt-8 space-y-2">
          <div className="h-4 rounded bg-sand" />
          <div className="h-4 rounded bg-sand" />
          <div className="h-4 w-2/3 rounded bg-sand" />
        </div>
        <div className="mt-8 h-12 w-full rounded-full bg-sand" />
        <div className="mt-6 h-48 rounded-2xl bg-sand" />
      </div>
    </div>
  )
}
