// Short success message after an action, read out by screen readers
export default function Notice({ message, tone = 'success' }) {
  return (
    <p aria-live="polite" className="min-h-0">
      {message && (
        <span
          className={`mb-5 block rounded-lg border px-4 py-3 text-sm ${
            tone === 'error' ? 'border-red-200 bg-red-50 text-red-800' : 'border-leaf/30 bg-leaf/10 text-ink'
          }`}
        >
          {message}
        </span>
      )}
    </p>
  )
}
