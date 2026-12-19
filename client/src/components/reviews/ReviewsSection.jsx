import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { addReview, editReview, getReviews, removeReview } from '../../api/client.js'
import { useAuth } from '../../context/AuthContext.jsx'
import useFetch from '../../hooks/useFetch.js'
import useForm from '../../hooks/useForm.js'
import FormField, { inputClass } from '../FormField.jsx'
import { FormAlert, SubmitButton } from '../AuthCard.jsx'
import ConfirmDialog from '../ConfirmDialog.jsx'
import Notice from '../Notice.jsx'
import Spinner from '../Spinner.jsx'
import { formatDate } from '../OrderStatus.jsx'
import { CheckIcon } from '../Icons.jsx'
import { Stars, StarInput } from './Stars.jsx'
import { notify } from '../../utils/notify.js'

const PAGE = 5

// Same limits as server/controllers/reviewController.js
const RULES = {
  rating: (v) => (v ? '' : 'Choose from 1 to 5 stars'),
  title: (v) => (v.trim().length <= 80 ? '' : 'Use at most 80 characters'),
  comment: (v) => {
    const n = v.trim().length
    if (n === 0) return 'Write a few words about the product'
    return n >= 10 && n <= 1000 ? '' : 'Use 10 to 1,000 characters'
  },
}

const linkButton = 'min-h-11 cursor-pointer rounded-md px-2 text-sm font-medium transition-colors'

// ---------- Summary: average, total and one bar per star level ----------
function RatingSummary({ summary, filter, onFilter }) {
  const { average, count, breakdown } = summary
  return (
    <div>
      <div className="flex items-end gap-3">
        <p className="font-display text-5xl leading-none font-semibold tabular-nums">{average.toFixed(1)}</p>
        <div className="pb-1">
          <Stars rating={average} className="size-5" />
          <p className="mt-1 text-sm text-ink-soft">
            Based on {count} {count === 1 ? 'review' : 'reviews'}
          </p>
        </div>
      </div>

      <ul className="mt-5 space-y-1" aria-label="Filter reviews by stars">
        {[5, 4, 3, 2, 1].map((stars) => {
          const n = breakdown[stars] ?? 0
          const percent = count ? Math.round((n / count) * 100) : 0
          const active = filter === stars
          return (
            <li key={stars}>
              <button
                type="button"
                disabled={n === 0}
                aria-pressed={active}
                onClick={() => onFilter(active ? 0 : stars)}
                aria-label={`${stars} ${stars === 1 ? 'star' : 'stars'}: ${n} ${n === 1 ? 'review' : 'reviews'}, ${percent}%`}
                className={`flex min-h-9 w-full cursor-pointer items-center gap-3 rounded-md px-2 text-sm transition-colors hover:bg-sand disabled:cursor-default disabled:hover:bg-transparent ${
                  active ? 'bg-sand font-semibold' : ''
                }`}
              >
                <span className="w-12 shrink-0 text-left">{stars} star</span>
                <span aria-hidden="true" className="h-2.5 flex-1 overflow-hidden rounded-full bg-line/70">
                  <span className="block h-full rounded-full bg-brass" style={{ width: `${percent}%` }} />
                </span>
                <span className="w-10 shrink-0 text-right text-ink-soft tabular-nums">{percent}%</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

// ---------- Write / edit form ----------
function ReviewForm({ review, onSave, onCancel }) {
  const initial = review
    ? { rating: String(review.rating), title: review.title, comment: review.comment }
    : { rating: '', title: '', comment: '' }
  const { values, field, checkAll } = useForm(initial, RULES)
  const [busy, setBusy] = useState(false)
  const [serverError, setServerError] = useState('')
  const comment = field('comment')

  async function handleSubmit(e) {
    e.preventDefault()
    setServerError('')
    if (!checkAll(e.currentTarget)) return
    setBusy(true)
    try {
      await onSave({ rating: Number(values.rating), title: values.title.trim(), comment: values.comment.trim() })
    } catch (err) {
      setServerError(err.message)
      setBusy(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-line bg-paper p-5">
      <h3 className="font-semibold">{review ? 'Edit your review' : 'Write a review'}</h3>
      <FormAlert message={serverError} />
      <StarInput {...field('rating')} />
      <FormField label="Title" hint="Optional, e.g. “Even better in person”" maxLength={80} {...field('title')} />
      <div>
        <label htmlFor="review-comment" className="block text-sm font-medium text-ink">
          Your review<span aria-hidden="true" className="text-clay"> *</span>
        </label>
        <textarea
          id="review-comment"
          rows={4}
          maxLength={1000}
          required
          aria-invalid={comment.error ? true : undefined}
          aria-describedby="review-comment-note"
          name={comment.name}
          value={comment.value}
          onChange={comment.onChange}
          onBlur={comment.onBlur}
          className={`${inputClass} mt-1.5 ${comment.error ? 'border-red-700' : 'border-line'}`}
        />
        <p id="review-comment-note" className={`mt-1.5 text-sm ${comment.error ? 'text-red-700' : 'text-ink-soft'}`}>
          {comment.error || `What did you like or not like? ${values.comment.trim().length} / 1,000`}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <div className="w-full sm:w-48">
          <SubmitButton busy={busy} busyLabel="Saving…">
            {review ? 'Save changes' : 'Post review'}
          </SubmitButton>
        </div>
        <button type="button" onClick={onCancel} className={`${linkButton} text-ink-soft hover:text-ink`}>
          Cancel
        </button>
      </div>
    </form>
  )
}

// ---------- One review ----------
function ReviewCard({ review, mine, canRemove, onEdit, onDelete }) {
  const edited = new Date(review.updatedAt) - new Date(review.createdAt) > 60_000
  return (
    <article className={`py-5 ${mine ? 'rounded-xl bg-sand/50 px-5' : ''}`}>
      {mine && <p className="mb-2 text-xs font-semibold text-clay">Your review</p>}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Stars rating={review.rating} />
        {review.title && <h3 className="font-semibold">{review.title}</h3>}
      </div>
      <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-ink-soft">
        <span className="font-medium text-ink">{review.author}</span>
        {review.verified && (
          <span className="inline-flex items-center gap-1 text-leaf">
            <CheckIcon className="size-4" /> Bought this
          </span>
        )}
        <span aria-hidden="true">·</span>
        <time dateTime={review.createdAt}>{formatDate(review.createdAt)}</time>
        {edited && <span>(edited)</span>}
      </p>
      <p className="mt-3 max-w-prose leading-relaxed whitespace-pre-line">{review.comment}</p>
      {(mine || canRemove) && (
        <div className="mt-2 -ml-2 flex gap-1">
          {mine && (
            <button type="button" onClick={onEdit} className={`${linkButton} text-clay hover:bg-sand`}>
              Edit
            </button>
          )}
          <button type="button" onClick={onDelete} className={`${linkButton} text-red-700 hover:bg-red-50`}>
            {mine ? 'Delete' : 'Remove'}
            <span className="sr-only"> review by {review.author}</span>
          </button>
        </div>
      )}
    </article>
  )
}

// ---------- The whole section ----------
// onSummary(summary) tells the product page about a new average, so the
// rating at the top of the page changes at the same moment.
export default function ReviewsSection({ slug, onSummary }) {
  const { user } = useAuth()
  const location = useLocation()
  const { status, data, error, retry } = useFetch((signal) => getReviews(slug, { signal }), slug)

  // Changes made on this page, on top of what was loaded
  const [changed, setChanged] = useState(null)
  const [mode, setMode] = useState(null) // null | 'write' | 'edit'
  const [filter, setFilter] = useState(0)
  const [visible, setVisible] = useState(PAGE)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [notice, setNotice] = useState({ message: '', tone: 'success' })

  const current = changed?.slug === slug ? changed : data ? { slug, ...data } : null

  function apply(reviews, summary, message) {
    setChanged({ slug, reviews, summary })
    onSummary?.(summary)
    setMode(null)
    setNotice({ message, tone: 'success' })
    notify.success(message)
  }

  async function save(details) {
    if (mode === 'edit') {
      const { review, summary } = await editReview(mine._id, details)
      apply(current.reviews.map((r) => (r._id === review._id ? review : r)), summary, 'Your review is updated.')
    } else {
      const { review, summary } = await addReview(slug, details)
      apply([review, ...current.reviews], summary, 'Thanks! Your review is posted.')
    }
  }

  async function confirmDelete() {
    setDeleting(true)
    try {
      const { summary } = await removeReview(toDelete._id)
      const wasMine = toDelete.userId === user?._id
      apply(current.reviews.filter((r) => r._id !== toDelete._id), summary, wasMine ? 'Your review is deleted.' : 'The review was removed.')
      if (filter && !summary.breakdown[filter]) setFilter(0)
    } catch (err) {
      setNotice({ message: err.message, tone: 'error' })
    } finally {
      setDeleting(false)
      setToDelete(null)
    }
  }

  const reviews = current?.reviews ?? []
  const mine = user ? reviews.find((r) => r.userId === user._id) : null
  // Your own review first, then the newest
  const ordered = mine ? [mine, ...reviews.filter((r) => r !== mine)] : reviews
  const shown = filter ? ordered.filter((r) => r.rating === filter) : ordered

  function writeArea() {
    if (mode) {
      return <ReviewForm key={mode} review={mode === 'edit' ? mine : null} onSave={save} onCancel={() => setMode(null)} />
    }
    if (!user) {
      return (
        <p className="text-sm text-ink-soft">
          <Link
            to="/login"
            state={{ from: location.pathname }}
            className="font-medium text-clay underline underline-offset-4 hover:text-clay-dark"
          >
            Log in to write a review
          </Link>
        </p>
      )
    }
    if (mine) return null
    return (
      <button
        type="button"
        onClick={() => {
          setMode('write')
          setNotice({ message: '' })
        }}
        className="min-h-11 cursor-pointer rounded-lg border border-clay px-5 text-sm font-medium text-clay transition-colors hover:bg-clay hover:text-white"
      >
        Write a review
      </button>
    )
  }

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="scroll-mt-20 border-t border-line">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 id="reviews-heading" className="font-display text-title font-medium">
          Customer reviews
        </h2>

        {status === 'loading' && !current && <Spinner label="Loading reviews" />}
        {status === 'error' && !current && (
          <p className="mt-4 text-sm text-ink-soft">
            We couldn’t load the reviews ({error.message}).{' '}
            <button type="button" onClick={retry} className="cursor-pointer font-medium text-clay underline underline-offset-4">
              Try again
            </button>
          </p>
        )}

        {current && (
          <div className="mt-6 grid gap-10 md:grid-cols-[18rem_1fr] lg:gap-16">
            <div className="space-y-6">
              {current.summary.count > 0 ? (
                <RatingSummary
                  summary={current.summary}
                  filter={filter}
                  onFilter={(stars) => {
                    setFilter(stars)
                    setVisible(PAGE)
                  }}
                />
              ) : (
                <p className="text-ink-soft">No reviews yet. Be the first to say what you think.</p>
              )}
              {mode !== 'edit' && writeArea()}
            </div>

            <div>
              <Notice message={notice.message} tone={notice.tone} />
              {mode === 'edit' && writeArea()}

              {filter > 0 && (
                <p className="mb-2 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
                  Showing {filter}-star reviews ({shown.length}).
                  <button
                    type="button"
                    onClick={() => setFilter(0)}
                    className="cursor-pointer font-medium text-clay underline underline-offset-4"
                  >
                    Show all
                  </button>
                </p>
              )}

              {shown.length > 0 && (
                <ul className="divide-y divide-line">
                  {shown.slice(0, visible).map((review) =>
                    mode === 'edit' && review === mine ? null : (
                      <li key={review._id}>
                        <ReviewCard
                          review={review}
                          mine={review === mine}
                          canRemove={user?.role === 'admin'}
                          onEdit={() => {
                            setMode('edit')
                            setNotice({ message: '' })
                          }}
                          onDelete={() => setToDelete(review)}
                        />
                      </li>
                    ),
                  )}
                </ul>
              )}

              {shown.length > visible && (
                <button
                  type="button"
                  onClick={() => setVisible((n) => n + PAGE)}
                  className="mt-4 min-h-11 cursor-pointer rounded-full border border-line px-5 text-sm font-medium transition-colors hover:bg-sand"
                >
                  Show more reviews ({shown.length - visible} more)
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        title={toDelete?.userId === user?._id ? 'Delete your review?' : `Remove the review by ${toDelete?.author}?`}
        confirmLabel={toDelete?.userId === user?._id ? 'Delete review' : 'Remove review'}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      >
        It disappears from the product page and the rating is worked out again. This can’t be undone.
      </ConfirmDialog>
    </section>
  )
}
