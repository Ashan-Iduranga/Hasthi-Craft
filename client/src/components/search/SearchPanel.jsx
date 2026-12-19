import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import * as m from 'motion/react-m'
import { getProducts } from '../../api/client.js'
import { formatLKR } from '../../utils/format.js'
import ProductImage from '../ProductImage.jsx'
import { ArrowRightIcon, SearchIcon } from '../Icons.jsx'

const WAIT_MS = 250 // pause after typing before searching
const MAX_RESULTS = 6

// Search bar that opens under the header. Results appear while typing.
// Keyboard: ↑ ↓ move through results, Enter opens one (or shows all results), Escape closes.
// Follows the ARIA combobox pattern: focus stays in the input while the list highlights.
export default function SearchPanel({ id, onClose }) {
  const navigate = useNavigate()
  const inputId = useId()
  const listId = useId()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState({ query: '', items: [], status: 'idle' })
  const [active, setActive] = useState(-1)
  const panelRef = useRef(null)

  const trimmed = query.trim()

  // Search after a short pause; an older request is cancelled by a newer one
  useEffect(() => {
    if (trimmed.length < 2) return
    const controller = new AbortController()
    const timer = setTimeout(() => {
      setResults((r) => ({ ...r, status: 'loading' }))
      getProducts({ q: trimmed, limit: MAX_RESULTS }, { signal: controller.signal })
        .then((items) => {
          setResults({ query: trimmed, items, status: 'done' })
          setActive(-1)
        })
        .catch((error) => {
          if (error.name !== 'AbortError') setResults({ query: trimmed, items: [], status: 'error' })
        })
    }, WAIT_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [trimmed])

  // Close on a click outside the panel (the search button toggles it itself)
  useEffect(() => {
    const onPointer = (e) => {
      if (!panelRef.current?.contains(e.target) && !e.target.closest('[data-search-toggle]')) onClose(false)
    }
    document.addEventListener('pointerdown', onPointer)
    return () => document.removeEventListener('pointerdown', onPointer)
  }, [onClose])

  const showList = trimmed.length >= 2 && results.query === trimmed
  const items = showList ? results.items : []

  function openProduct(product) {
    onClose(false)
    navigate(`/products/${product.slug}`)
  }
  function showAll() {
    if (!trimmed) return
    onClose(false)
    navigate(`/?q=${encodeURIComponent(trimmed)}#shop`)
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowDown' && items.length) {
      e.preventDefault()
      setActive((i) => (i + 1) % items.length)
    } else if (e.key === 'ArrowUp' && items.length) {
      e.preventDefault()
      setActive((i) => (i <= 0 ? items.length - 1 : i - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (active >= 0 && items[active]) openProduct(items[active])
      else showAll()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose(true) // true: put focus back on the search button
    }
  }

  return (
    <m.div
      id={id}
      ref={panelRef}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-x-0 top-full border-b border-line bg-cream shadow-lg shadow-ink/5"
    >
      <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            showAll()
          }}
          className="relative"
        >
          <label htmlFor={inputId} className="sr-only">
            Search the shop
          </label>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-ink-soft" />
          <input
            id={inputId}
            type="search"
            // The user just pressed the search button, so the box takes focus
            autoFocus
            autoComplete="off"
            enterKeyHint="search"
            placeholder="Search masks, brass, batik, villages…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-expanded={items.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
            className="min-h-14 w-full rounded-full border border-line bg-paper pr-5 pl-13 [&::-webkit-search-cancel-button]:appearance-none text-base text-ink placeholder:text-ink-soft/70 focus-visible:border-clay"
          />
        </form>

        <div aria-live="polite" className="sr-only">
          {showList && (items.length ? `${items.length} results` : 'No results')}
        </div>

        <ul id={listId} role="listbox" aria-label="Search results" className="mt-3">
          {items.map((product, index) => (
            <li
              key={product._id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              onPointerDown={(e) => e.preventDefault()} // keep focus in the input
              onClick={() => openProduct(product)}
              onPointerMove={() => setActive(index)}
              className={`flex cursor-pointer items-center gap-4 rounded-2xl p-2 ${index === active ? 'bg-sand' : ''}`}
            >
              <ProductImage src={product.image} alt="" className="size-14 shrink-0 rounded-xl" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-lg text-ink">{product.name}</span>
                <span className="block text-xs font-semibold tracking-[0.14em] text-ink-soft uppercase">
                  {product.origin}
                </span>
              </span>
              <span className="shrink-0 text-sm font-medium tabular-nums">{formatLKR(product.price)}</span>
            </li>
          ))}
        </ul>

        {showList && items.length === 0 && results.status !== 'error' && (
          <p className="mt-4 px-2 text-sm text-ink-soft">
            Nothing matches “{trimmed}”. Try a craft (brass, batik) or a village (Ambalangoda).
          </p>
        )}
        {results.status === 'error' && <p className="mt-4 px-2 text-sm text-red-700">Search isn’t working right now.</p>}
        {showList && items.length > 0 && (
          <button
            type="button"
            onClick={showAll}
            className="group mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 px-2 text-sm font-medium whitespace-nowrap text-clay"
          >
            See all results for “{trimmed}”
            <ArrowRightIcon className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
          </button>
        )}
      </div>
    </m.div>
  )
}
