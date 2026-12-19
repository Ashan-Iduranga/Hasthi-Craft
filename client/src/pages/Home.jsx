import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { getProducts } from '../api/client.js'
import { CATEGORIES, categoryLabel } from '../data/categories.js'
import ProductGrid from '../components/ProductGrid.jsx'
import Loader from '../components/Loader.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'

export default function Home() {
  // The selected category lives in the URL (?category=masks) so it can be shared and bookmarked
  const [searchParams, setSearchParams] = useSearchParams()
  const category = searchParams.get('category') || ''

  const [reloadKey, setReloadKey] = useState(0)
  // The finished request, tagged with the category/reload it was for
  const [result, setResult] = useState(null)
  const requestKey = `${category}|${reloadKey}`

  useEffect(() => {
    const controller = new AbortController()

    getProducts({ category }, { signal: controller.signal })
      .then((data) => setResult({ key: requestKey, products: data, error: '' }))
      .catch((err) => {
        if (controller.signal.aborted) return
        setResult({ key: requestKey, products: [], error: err.message })
      })

    // Cancel the request if the category changes before it finishes
    return () => controller.abort()
  }, [category, requestKey])

  // Still loading while the latest result belongs to an older request
  const isCurrent = result?.key === requestKey
  const status = !isCurrent ? 'loading' : result.error ? 'error' : 'success'
  const products = isCurrent ? result.products : []
  const error = isCurrent ? result.error : ''

  const retry = useCallback(() => setReloadKey((k) => k + 1), [])

  function selectCategory(id) {
    setSearchParams(id ? { category: id } : {}, { preventScrollReset: true })
  }

  const heading = category ? categoryLabel(category) : 'All crafts'

  return (
    <>
      {/* Hero */}
      <section className="border-b border-line bg-sand/50">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1fr_minmax(0,34rem)] lg:px-8">
          <div>
            <p className="text-sm font-medium tracking-wide text-clay uppercase">Handmade in Sri Lanka</p>
            <h1 className="mt-3 max-w-2xl font-display text-4xl leading-tight font-semibold sm:text-5xl">
              Masks, brass, batik and clay, straight from the craft villages.
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-soft">
              Every piece is made by hand in places like Ambalangoda, Pilimatalawa and Molagoda,
              and posted island-wide with cash on delivery.
            </p>
            <a
              href="#products"
              className="mt-8 inline-flex min-h-11 items-center rounded-lg bg-clay px-6 text-sm font-medium text-white transition-colors hover:bg-clay-dark"
            >
              Browse the collection
            </a>
          </div>
          {/* Photo: Pierre André Leclercq, CC0 (see the Credits page) */}
          <img
            src="/images/hero.jpg"
            alt="Hand-painted Raksha masks hanging in a woodcarving workshop"
            width="1280"
            height="766"
            fetchPriority="high"
            className="aspect-[5/3] w-full rounded-2xl object-cover shadow-sm"
          />
        </div>
      </section>

      {/* Products */}
      <section id="products" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-3xl font-semibold">{heading}</h2>
          {status === 'success' && (
            <p className="text-sm text-ink-soft" aria-live="polite">
              {products.length} {products.length === 1 ? 'product' : 'products'}
            </p>
          )}
        </div>

        <div role="group" aria-label="Filter by category" className="mt-6 flex flex-wrap gap-2">
          {[{ id: '', label: 'All' }, ...CATEGORIES].map((c) => {
            const active = c.id === category
            return (
              <button
                key={c.id || 'all'}
                type="button"
                aria-pressed={active}
                onClick={() => selectCategory(c.id)}
                className={`min-h-10 cursor-pointer rounded-full border px-4 text-sm font-medium transition-colors ${
                  active
                    ? 'border-clay bg-clay text-white'
                    : 'border-line bg-cream text-ink-soft hover:border-ink-soft hover:text-ink'
                }`}
              >
                {c.label}
              </button>
            )
          })}
        </div>

        <div className="mt-10">
          {status === 'loading' && <Loader />}
          {status === 'error' && (
            <ErrorMessage title="We couldn't load the products" message={error} onRetry={retry} />
          )}
          {status === 'success' && products.length === 0 && (
            <ErrorMessage
              title="No products here yet"
              message="Run `npm run seed` to add the sample products, or pick another category."
            />
          )}
          {status === 'success' && products.length > 0 && <ProductGrid products={products} />}
        </div>
      </section>
    </>
  )
}
