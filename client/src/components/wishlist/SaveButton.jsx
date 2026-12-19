import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '../../context/AuthContext.jsx'
import { useWishlist } from '../../context/WishlistContext.jsx'
import { HeartIcon } from '../Icons.jsx'
import { notify } from '../../utils/notify.js'

// Heart button that saves a product to the wishlist or takes it off.
// variant "icon": round button on top of a product photo.
// variant "full": button with text, for the product page.
// Guests are sent to log in, then come back to this page.
export default function SaveButton({ product, variant = 'icon', className = '' }) {
  const { user } = useAuth()
  const { isSaved, toggle } = useWishlist()
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState('')
  // Ignore clicks while a save or remove is on its way, so the two can't cross
  const [busy, setBusy] = useState(false)
  const saved = isSaved(product._id)

  async function handleClick() {
    if (!user) {
      navigate('/login', { state: { from: location.pathname + location.search } })
      return
    }
    if (busy) return
    setError('')
    setBusy(true)
    try {
      await toggle(product)
      // saved is the state before the click
      notify.success(saved ? 'Removed from your wishlist' : 'Saved to your wishlist', { id: 'wishlist', description: product.name })
    } catch (err) {
      setError(err.message || 'That didn’t work. Try again.')
    } finally {
      setBusy(false)
    }
  }

  // A toggle button keeps one name; aria-pressed tells screen readers whether it's saved
  const label = `Save ${product.name} to your wishlist`

  const status = (
    <span role="status" className={variant === 'icon' ? 'sr-only' : 'mt-1 block text-sm text-red-700 empty:hidden'}>
      {error}
    </span>
  )

  if (variant === 'full') {
    return (
      <div className={className}>
        <button
          type="button"
          onClick={handleClick}
          aria-pressed={saved}
          aria-label={label}
          className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-5 text-sm font-medium transition-colors ${
            saved ? 'border-clay bg-clay/5 text-clay' : 'border-line text-ink-soft hover:border-clay hover:text-clay'
          }`}
        >
          <HeartIcon className="size-5" filled={saved} />
          {saved ? 'Saved to wishlist' : 'Save to wishlist'}
        </button>
        {status}
      </div>
    )
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={saved}
        aria-label={label}
        title={saved ? 'Saved' : 'Save'}
        className={`flex size-11 cursor-pointer items-center justify-center rounded-full border border-line bg-cream/90 transition-colors hover:bg-cream active:scale-95 ${
          saved ? 'text-clay' : 'text-ink-soft hover:text-clay'
        } ${className}`}
      >
        <HeartIcon className="size-5" filled={saved} />
      </button>
      {status}
    </>
  )
}
