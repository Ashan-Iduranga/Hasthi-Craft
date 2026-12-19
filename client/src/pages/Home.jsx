import { Link, useSearchParams } from 'react-router'
import { getProducts, getRecentReviews } from '../api/client.js'
import { CATEGORIES, CATEGORY_PHOTOS, categoryLabel } from '../data/categories.js'
import { CRAFTS, STORY_PHOTO } from '../data/story.js'
import useFetch from '../hooks/useFetch.js'
import ProductGrid from '../components/ProductGrid.jsx'
import ProductCard from '../components/ProductCard.jsx'
import Loader from '../components/Loader.jsx'
import SortMenu from '../components/shop/SortMenu.jsx'
import ViewToggle from '../components/shop/ViewToggle.jsx'
import useStoredView from '../hooks/useStoredView.js'
import ErrorMessage from '../components/ErrorMessage.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import Reveal from '../components/Reveal.jsx'
import { Stars } from '../components/reviews/Stars.jsx'
import { ArrowRightIcon, BanknoteIcon, ChatQuoteIcon, HandIcon, TruckIcon } from '../components/Icons.jsx'

const SORT_OPTIONS = [
  { id: '', label: 'Featured' },
  { id: 'newest', label: 'Newest' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'rating', label: 'Top rated' },
]

const VALUES = [
  { icon: HandIcon, title: 'Made by hand', text: 'One piece at a time, by village artisans.' },
  { icon: TruckIcon, title: 'Island-wide delivery', text: 'Packed with care, posted to any town.' },
  { icon: BanknoteIcon, title: 'Cash on delivery', text: 'Pay at your door when it arrives.' },
  { icon: ChatQuoteIcon, title: 'Real reviews', text: 'Written by customers, marked when they bought it.' },
]

// ---------- Hero: full-width photo with the headline on top ----------
function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-ink">
      {/* Photo: Pierre André Leclercq, CC0 (see the Credits page) */}
      <img
        src="/images/hero.jpg"
        alt=""
        width="1280"
        height="766"
        fetchPriority="high"
        className="absolute inset-0 -z-10 size-full object-cover object-[70%_center]"
      />
      {/* Darkens the left side so the text stays readable on any part of the photo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/90 via-ink/75 to-ink/55 sm:via-ink/65 sm:to-ink/15"
      />
      <div className="mx-auto flex min-h-[34rem] max-w-7xl flex-col justify-center px-4 py-20 sm:px-6 md:min-h-[40rem] lg:px-8">
        <p className="eyebrow text-sand">From the craft villages of Sri Lanka</p>
        <h1
          id="hero-title"
          className="mt-5 max-w-4xl font-display text-display font-medium text-cream [&_em]:text-[#e8b48f] [&_em]:italic"
        >
          Made by hand, <br className="hidden sm:block" />
          <em>rooted</em> in the villages.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-cream/85">
          Masks from Ambalangoda, brass from Pilimatalawa, clay from Molagoda. Each piece is made by
          the families who keep these crafts alive, and delivered to your door.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/#shop" className="btn btn-light">
            Shop the collection
          </Link>
          <Link to="/#story" className="btn border border-cream/50 text-cream hover:border-cream hover:bg-cream/10">
            Our story
          </Link>
        </div>
      </div>
    </section>
  )
}

// ---------- Four promises, right under the hero ----------
function Values() {
  return (
    <section aria-label="Why shop with us" className="border-b border-line bg-paper">
      <ul className="mx-auto grid max-w-7xl grid-cols-1 gap-x-6 gap-y-6 px-4 py-10 min-[480px]:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {VALUES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-sand text-clay">
              <Icon className="size-5" />
            </span>
            <span>
              <span className="block font-medium text-ink">{title}</span>
              <span className="mt-0.5 block text-sm leading-snug text-ink-soft">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

// ---------- Round photo links to each category ----------
function Crafts() {
  return (
    <section id="crafts" aria-labelledby="crafts-title" className="scroll-mt-24 px-4 pt-20 sm:px-6 lg:px-8">
      <SectionHeading id="crafts-title" eyebrow="Shop by craft" title={<>Six crafts, <em>one</em> island</>} align="center" />
      <ul className="mx-auto mt-12 grid max-w-6xl grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-8 lg:grid-cols-6">
        {CATEGORIES.map((category, index) => (
          <Reveal as="li" key={category.id} delay={index * 0.05} y={16}>
            <Link to={`/?category=${category.id}#shop`} className="group flex flex-col items-center text-center">
              <span className="block aspect-square w-full max-w-40 overflow-hidden rounded-full bg-sand ring-1 ring-line ring-offset-4 ring-offset-cream transition-shadow group-hover:ring-clay">
                <img
                  src={CATEGORY_PHOTOS[category.id]}
                  alt=""
                  width="320"
                  height="320"
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 motion-reduce:transition-none"
                />
              </span>
              <span className="mt-4 text-[0.7rem] font-semibold tracking-[0.16em] text-ink uppercase sm:text-xs">
                {category.label}
              </span>
              <span className="mt-1 text-xs text-ink-soft underline-offset-4 group-hover:text-clay group-hover:underline">
                Shop now
              </span>
            </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}

// ---------- A row of hand-picked pieces ----------
function Featured() {
  const { status, data } = useFetch((signal) => getProducts({ featured: true }, { signal }), 'featured')
  if (status === 'error' || (status === 'success' && !data.length)) return null

  return (
    <section aria-labelledby="featured-title" className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading id="featured-title" eyebrow="Hand-picked" title={<>Featured <em>pieces</em></>}>
          One favourite from every craft village.
        </SectionHeading>
        <Link to="/#shop" className="group inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-medium whitespace-nowrap text-ink">
          <span className="underline-offset-4 group-hover:underline">Browse everything</span>
          <ArrowRightIcon className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      {status === 'loading' ? (
        <div className="mt-12">
          <Loader count={3} />
        </div>
      ) : (
        // Phones: swipe sideways. Wider screens: a grid.
        <ul className="-mx-4 mt-12 flex snap-x snap-mandatory scroll-px-4 gap-5 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-12 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
          {data.map((product, index) => (
            <Reveal as="li" key={product._id} delay={(index % 3) * 0.08} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <ProductCard product={product} />
            </Reveal>
          ))}
        </ul>
      )}
    </section>
  )
}

// ---------- The story behind the crafts ----------
function Story() {
  return (
    <section id="story" aria-labelledby="story-title" className="mt-28 scroll-mt-24 bg-sand/60 py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-8">
        <Reveal className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <img
            src={STORY_PHOTO.src}
            alt={STORY_PHOTO.alt}
            width={STORY_PHOTO.width}
            height={STORY_PHOTO.height}
            loading="lazy"
            className="aspect-[4/5] w-full rounded-[2rem] object-cover"
          />
          {/* Round stamp in the corner, like a maker's mark */}
          <span
            aria-hidden="true"
            className="absolute -right-2 -bottom-6 flex size-28 rotate-[-8deg] flex-col items-center justify-center rounded-full bg-clay text-center text-cream shadow-lg shadow-ink/20 sm:-right-6 sm:size-32"
          >
            <span className="font-display text-3xl leading-none italic">By hand</span>
            <span className="mt-1.5 text-[0.58rem] font-semibold tracking-[0.18em] uppercase">Village made</span>
          </span>
        </Reveal>

        <div>
          <SectionHeading id="story-title" eyebrow="The story behind every piece" title={<>The hands behind the <em>craft</em></>}>
            Sri Lanka’s crafts grew up village by village. Families pass the skills down, and each
            village is known for its own. We bring their work together in one place.
          </SectionHeading>

          <ul className="mt-10 divide-y divide-line border-y border-line">
            {CRAFTS.map((craft, index) => (
              <Reveal as="li" key={craft.craft} delay={index * 0.06} y={12}>
                <Link to={`/?category=${craft.id}#shop`} className="group flex items-center gap-5 py-5">
                  <img
                    src={craft.photo}
                    alt=""
                    width="96"
                    height="96"
                    loading="lazy"
                    className="size-16 shrink-0 rounded-2xl object-cover sm:size-20"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[0.68rem] font-semibold tracking-[0.18em] text-clay uppercase">
                      {craft.village}
                    </span>
                    <span className="mt-0.5 block font-display text-xl font-medium text-ink">{craft.craft}</span>
                    <span className="mt-1 block text-sm leading-snug text-ink-soft">{craft.line}</span>
                  </span>
                  <ArrowRightIcon className="size-5 shrink-0 text-ink-soft transition-transform group-hover:translate-x-1 group-hover:text-clay" />
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

// ---------- Real reviews on an olive band (hidden when there are none) ----------
function Reviews() {
  const { status, data } = useFetch((signal) => getRecentReviews({ signal }), 'recent-reviews')
  const reviews = data?.reviews ?? []
  if (status !== 'success' || reviews.length === 0) return null

  return (
    <section aria-labelledby="reviews-title" className="bg-moss py-24 text-cream">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="reviews-title"
          eyebrow="Words from our customers"
          title={<>Loved in <em>homes</em> across the island</>}
          align="center"
          tone="light"
        />
        <ul className={`mt-14 grid gap-6 ${reviews.length > 1 ? 'md:grid-cols-2' : 'mx-auto max-w-xl'} ${reviews.length > 2 ? 'lg:grid-cols-3' : ''}`}>
          {reviews.map((review, index) => (
            <Reveal
              as="li"
              key={review._id}
              delay={index * 0.08}
              className="flex flex-col rounded-3xl bg-moss-dark/70 p-8 ring-1 ring-cream/10"
            >
              <Stars rating={review.rating} className="size-5" />
              <blockquote className="mt-5 flex-1 font-display text-xl leading-snug">
                {review.title && <p className="mb-2 font-medium text-cream">{review.title}</p>}
                <p className="text-cream/85 italic">“{review.comment}”</p>
              </blockquote>
              <p className="mt-6 text-sm text-cream/75">
                <span className="font-semibold text-cream">{review.author}</span> on{' '}
                <Link to={`/products/${review.product.slug}`} className="underline underline-offset-4 hover:text-white">
                  {review.product.name}
                </Link>
              </p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

// ---------- The full collection with filters and sort ----------
function Shop() {
  // Category and sort live in the URL (?category=masks&sort=price-asc) so they can be shared
  const [searchParams, setSearchParams] = useSearchParams()
  const category = searchParams.get('category') || ''
  const sort = searchParams.get('sort') || ''
  const q = (searchParams.get('q') || '').trim()

  const { status, data, error, retry } = useFetch(
    (signal) => getProducts({ category, sort, q }, { signal }),
    `shop|${category}|${sort}|${q}`,
  )
  const products = data ?? []
  const [view, setView] = useStoredView()

  function update(changes) {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    setSearchParams(next, { preventScrollReset: true })
  }

  return (
    <section id="shop" aria-labelledby="shop-title" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-24 sm:px-6 lg:px-8">
      <SectionHeading
        id="shop-title"
        eyebrow="The collection"
        title={
          q ? (
            <>
              Results for <em>“{q}”</em>
            </>
          ) : category ? (
            categoryLabel(category)
          ) : (
            <>
              Every piece, <em>every</em> craft
            </>
          )
        }
      />
      {q && (
        <button
          type="button"
          onClick={() => update({ q: '' })}
          className="mt-4 inline-flex min-h-10 cursor-pointer items-center rounded-full border border-line bg-paper px-4 text-sm text-ink-soft hover:border-ink-soft hover:text-ink"
        >
          Clear search<span aria-hidden="true" className="ml-2">×</span>
        </button>
      )}

      <div className="mt-10 border-y border-line py-4 lg:flex lg:items-center lg:justify-between lg:gap-6">
        {/* Phones and tablets: one row of chips you swipe sideways; wide screens: they wrap */}
        <div
          role="group"
          aria-label="Filter by category"
          className="-mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 lg:pb-0"
        >
          {[{ id: '', label: 'All' }, ...CATEGORIES].map((c) => {
            const active = c.id === category
            return (
              <button
                key={c.id || 'all'}
                type="button"
                aria-pressed={active}
                onClick={() => update({ category: c.id })}
                className={`min-h-10 shrink-0 cursor-pointer snap-start rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'border-ink bg-ink text-cream'
                    : 'border-line bg-paper text-ink-soft hover:border-ink-soft hover:text-ink'
                }`}
              >
                {c.label}
              </button>
            )
          })}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 lg:mt-0 lg:shrink-0 lg:justify-end lg:gap-4">
          <p className="text-sm whitespace-nowrap text-ink-soft tabular-nums" aria-live="polite">
            {status === 'success' && `${products.length} ${products.length === 1 ? 'piece' : 'pieces'}`}
          </p>
          <div className="flex items-center gap-2">
            <SortMenu options={SORT_OPTIONS} value={sort} onChange={(id) => update({ sort: id })} />
            <ViewToggle value={view} onChange={setView} />
          </div>
        </div>
      </div>

      <div className="mt-12">
        {status === 'loading' && <Loader view={view} />}
        {status === 'error' && (
          <ErrorMessage title="We couldn't load the products" message={error.message} onRetry={retry} />
        )}
        {status === 'success' && products.length === 0 && (
          <ErrorMessage
            title={q ? `Nothing matches “${q}”` : 'No pieces here yet'}
            message={q ? 'Try another word, or clear the search.' : 'Pick another craft, or come back soon.'}
          />
        )}
        {status === 'success' && products.length > 0 && <ProductGrid products={products} view={view} />}
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <Hero />
      <Values />
      <Crafts />
      <Featured />
      <Story />
      <Reviews />
      <Shop />
    </>
  )
}
