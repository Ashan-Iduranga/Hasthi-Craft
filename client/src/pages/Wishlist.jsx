import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useCart } from '../context/CartContext.jsx'
import { useCartUI } from '../context/CartUIContext.jsx'
import { useWishlist } from '../context/WishlistContext.jsx'
import { formatLKR } from '../utils/format.js'
import ProductImage from '../components/ProductImage.jsx'
import Notice from '../components/Notice.jsx'
import Spinner from '../components/Spinner.jsx'
import { inputClass } from '../components/FormField.jsx'
import { HeartIcon } from '../components/Icons.jsx'

const NOTE_MAX = 200
const smallButton = 'min-h-10 cursor-pointer rounded-lg px-2 text-sm font-medium transition-colors'

// ---------- The private note under each saved item ----------
function NoteEditor({ item, onSave }) {
  const id = useId()
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(item.note)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const textRef = useRef(null)
  const openButtonRef = useRef(null)
  const returnFocus = useRef(false)

  useEffect(() => {
    if (editing) textRef.current?.focus()
    else if (returnFocus.current) {
      openButtonRef.current?.focus()
      returnFocus.current = false
    }
  }, [editing])

  function open() {
    setText(item.note)
    setError('')
    setEditing(true)
  }

  function close() {
    returnFocus.current = true
    setEditing(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (text.trim().length > NOTE_MAX) return setError(`Keep the note to ${NOTE_MAX} characters`)
    setBusy(true)
    setError('')
    try {
      await onSave(text.trim())
      close()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (editing) {
    const length = text.trim().length
    return (
      <form onSubmit={handleSubmit} className="mt-3 max-w-md">
        <label htmlFor={`${id}-note`} className="block text-sm font-medium">
          Note for {item.product.name}
        </label>
        <textarea
          ref={textRef}
          id={`${id}-note`}
          rows={2}
          maxLength={NOTE_MAX}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && close()}
          aria-describedby={`${id}-hint`}
          aria-invalid={error ? true : undefined}
          placeholder="e.g. For Amma’s birthday in March"
          className={`${inputClass} mt-1.5 ${error ? 'border-red-700' : 'border-line'}`}
        />
        <p id={`${id}-hint`} className={`mt-1 text-sm ${error ? 'text-red-700' : 'text-ink-soft'}`}>
          {error || `Only you can see this. ${length} / ${NOTE_MAX}`}
        </p>
        <div className="mt-2 flex gap-2">
          <button
            type="submit"
            disabled={busy}
            className="min-h-10 cursor-pointer rounded-full bg-ink px-4 text-sm font-medium text-white transition-colors hover:bg-ink/85 disabled:opacity-60"
          >
            {busy ? 'Saving…' : 'Save note'}
          </button>
          <button type="button" onClick={close} className={`${smallButton} text-ink-soft hover:text-ink`}>
            Cancel
          </button>
        </div>
      </form>
    )
  }

  return item.note ? (
    <div className="mt-3 max-w-md rounded-lg border-l-2 border-brass bg-sand/60 px-3 py-2">
      <p className="text-sm whitespace-pre-line">
        <span className="sr-only">Your note: </span>
        {item.note}
      </p>
      <button ref={openButtonRef} type="button" onClick={open} className={`${smallButton} -ml-2 text-clay hover:underline`}>
        Edit note<span className="sr-only"> for {item.product.name}</span>
      </button>
    </div>
  ) : (
    <button
      ref={openButtonRef}
      type="button"
      onClick={open}
      className={`${smallButton} mt-2 -ml-2 text-clay hover:underline`}
    >
      + Add a note<span className="sr-only"> for {item.product.name}</span>
    </button>
  )
}

// ---------- One saved product ----------
function SavedItem({ item, onRemove, onSaveNote }) {
  const { addToCart, quantityOf } = useCart()
  const { notifyAdded } = useCartUI()
  const [added, setAdded] = useState(false)
  const { product, available } = item
  const soldOut = product.stock <= 0
  const allInCart = quantityOf(product._id) >= product.stock

  useEffect(() => {
    if (!added) return
    const timer = setTimeout(() => setAdded(false), 2000)
    return () => clearTimeout(timer)
  }, [added])

  let stockNote = null
  if (!available) stockNote = <p className="mt-1 text-sm font-medium text-ink-soft">No longer sold</p>
  else if (soldOut) stockNote = <p className="mt-1 text-sm font-medium text-red-700">Sold out for now</p>
  else if (product.stock <= 5) stockNote = <p className="mt-1 text-sm font-medium text-clay-dark">Only {product.stock} left</p>

  const name = available ? (
    <Link to={`/products/${product.slug}`} className="hover:text-clay-dark">
      {product.name}
    </Link>
  ) : (
    product.name
  )

  return (
    <li className="flex gap-4 py-5 sm:gap-6">
      <div className={`shrink-0 self-start overflow-hidden rounded-lg bg-sand ${available ? '' : 'opacity-60'}`}>
        {available ? (
          <Link to={`/products/${product.slug}`} tabIndex={-1} aria-hidden="true">
            <ProductImage src={product.image} alt="" className="size-20 sm:size-28" />
          </Link>
        ) : (
          <ProductImage src={product.image} alt="" className="size-20 sm:size-28" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            {product.origin && <p className="text-xs font-medium tracking-wide text-ink-soft uppercase">{product.origin}</p>}
            <h2 className="font-display text-lg leading-snug font-semibold">{name}</h2>
            <p className="mt-0.5 text-sm tabular-nums">{formatLKR(product.price)}</p>
            {stockNote}
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            {available && !soldOut && (
              <button
                type="button"
                disabled={allInCart}
                onClick={() => {
                  addToCart(product, 1)
                  notifyAdded(product, 1)
                  setAdded(true)
                }}
                className="min-h-10 cursor-pointer rounded-full bg-clay px-4 text-sm font-medium text-white transition-colors hover:bg-clay-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                {added ? 'Added ✓' : allInCart ? 'All in your cart' : 'Add to cart'}
                <span className="sr-only"> {product.name}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onRemove(item)}
              className={`${smallButton} text-ink-soft underline underline-offset-4 hover:text-red-700`}
            >
              Remove<span className="sr-only"> {product.name}</span>
            </button>
          </div>
        </div>

        <NoteEditor item={item} onSave={(note) => onSaveNote(product._id, note)} />
      </div>
    </li>
  )
}

export default function Wishlist() {
  const { items, status, count, remove, add, setNote } = useWishlist()
  const [removed, setRemoved] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!removed) return
    const timer = setTimeout(() => setRemoved(null), 8000)
    return () => clearTimeout(timer)
  }, [removed])

  async function handleRemove(item) {
    setError('')
    try {
      await remove(item.productId)
      setRemoved(item)
    } catch (err) {
      setError(err.message)
    }
  }

  async function undoRemove() {
    const item = removed
    setRemoved(null)
    try {
      await add(item.product, item.note)
    } catch (err) {
      setError(err.message)
    }
  }

  const messages = (
    <>
      <div aria-live="polite" className="min-h-0">
        {removed && (
          <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-sand px-4 py-3 text-sm">
            Removed {removed.product.name}
            {removed.note && ' and its note'}.
            <button type="button" onClick={undoRemove} className="cursor-pointer font-medium text-clay underline underline-offset-4">
              Undo
            </button>
          </p>
        )}
      </div>
      <div className="mt-6 empty:mt-0">
        <Notice message={error} tone="error" />
      </div>
    </>
  )

  if (status === 'loading' || status === 'idle') return <Spinner label="Loading your wishlist" />

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-title font-medium">Your wishlist</h1>
      {count > 0 && (
        <p className="mt-1 text-ink-soft">
          {count} saved {count === 1 ? 'piece' : 'pieces'}. Notes are private: only you can see them.
        </p>
      )}
      {messages}

      {status === 'error' ? (
        <p className="mt-8 text-ink-soft">We couldn’t load your wishlist. Check that the server is running, then reload the page.</p>
      ) : count === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-14 text-center">
          <HeartIcon className="size-10 text-ink-soft" />
          <p className="mt-4 text-lg font-medium">Nothing saved yet</p>
          <p className="mt-1 max-w-sm text-ink-soft">
            Tap the heart on any piece to keep it here. You can add a note, like who it’s for.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex min-h-11 items-center rounded-full bg-clay px-6 text-sm font-medium text-white transition-colors hover:bg-clay-dark"
          >
            Browse the shop
          </Link>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {items.map((item) => (
            <SavedItem key={item.productId} item={item} onRemove={handleRemove} onSaveNote={setNote} />
          ))}
        </ul>
      )}
    </section>
  )
}
