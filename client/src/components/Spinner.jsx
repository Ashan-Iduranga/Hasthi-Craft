// Centered spinner for page-level waits (checking login, loading an order)
export default function Spinner({ label = 'Loading' }) {
  return (
    <div role="status" className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-ink-soft">
      <span
        aria-hidden="true"
        className="size-8 animate-spin rounded-full border-2 border-line border-t-clay motion-reduce:animate-none"
      />
      <span className="text-sm">{label}…</span>
    </div>
  )
}
