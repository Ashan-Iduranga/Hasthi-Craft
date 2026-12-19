import { useId, useState } from 'react'
import { StarIcon } from '../Icons.jsx'

// eslint-disable-next-line react-refresh/only-export-components
export const RATING_WORDS = { 1: 'Poor', 2: 'Fair', 3: 'Good', 4: 'Very good', 5: 'Excellent' }

// Five stars showing a rating (e.g. 4.3 shows four filled stars).
// The label is for screen readers; the stars themselves are hidden from them.
export function Stars({ rating, className = 'size-4' }) {
  const filled = Math.round(rating)
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon key={n} className={`${className} ${n <= filled ? 'text-brass' : 'text-line'}`} />
      ))}
    </span>
  )
}

// Star picker for the review form: five radio buttons drawn as stars.
// Arrow keys move between them like any radio group.
export function StarInput({ name, value, onChange, onBlur, error }) {
  const id = useId()
  const [hover, setHover] = useState(0)
  const shown = hover || Number(value) || 0

  return (
    <fieldset aria-describedby={error ? `${id}-error` : `${id}-word`}>
      <legend className="text-sm font-medium text-ink">
        Your rating<span aria-hidden="true" className="text-clay"> *</span>
      </legend>
      <div className="mt-1.5 flex items-center gap-3">
        <div className="flex" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label
              key={n}
              onMouseEnter={() => setHover(n)}
              className="flex size-11 cursor-pointer items-center justify-center rounded-md has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-clay/35"
            >
              <input
                type="radio"
                name={name}
                value={n}
                checked={Number(value) === n}
                onChange={onChange}
                onBlur={onBlur}
                aria-invalid={error ? true : undefined}
                className="sr-only"
              />
              <StarIcon
                className={`size-7 transition-colors ${n <= shown ? 'text-brass' : 'text-line'} ${
                  error && !shown ? 'text-red-200' : ''
                }`}
              />
              <span className="sr-only">
                {n} {n === 1 ? 'star' : 'stars'}, {RATING_WORDS[n]}
              </span>
            </label>
          ))}
        </div>
        <span id={`${id}-word`} className="text-sm text-ink-soft" aria-hidden={!shown}>
          {shown ? RATING_WORDS[shown] : ''}
        </span>
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </fieldset>
  )
}
