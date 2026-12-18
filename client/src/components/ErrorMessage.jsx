export default function ErrorMessage({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div role="alert" className="rounded-xl border border-line bg-sand/60 px-6 py-10 text-center">
      <p className="font-display text-xl font-semibold">{title}</p>
      {message && <p className="mt-2 text-sm text-ink-soft">{message}</p>}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 min-h-11 cursor-pointer rounded-lg border border-clay px-5 text-sm font-medium text-clay transition-colors hover:bg-clay hover:text-white"
        >
          Try again
        </button>
      )}
    </div>
  )
}
