// Shared frame for the login and register pages
export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <section className="flex justify-center px-4 py-12 sm:py-16">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-line bg-paper p-6 shadow-sm sm:p-8">
          <h1 className="font-display text-4xl font-medium">{title}</h1>
          {subtitle && <p className="mt-2 text-ink-soft">{subtitle}</p>}
          <div className="mt-7">{children}</div>
        </div>
        {footer && <p className="mt-6 text-center text-sm text-ink-soft">{footer}</p>}
      </div>
    </section>
  )
}

// Error from the server (wrong password, email taken), shown above the form
export function FormAlert({ message }) {
  if (!message) return null
  return (
    <p role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
      {message}
    </p>
  )
}

export function SubmitButton({ busy, children, busyLabel, form }) {
  return (
    <button
      type="submit"
      form={form}
      disabled={busy}
      className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-clay px-6 text-base font-medium text-white transition-colors hover:bg-clay-dark disabled:cursor-wait disabled:opacity-70"
    >
      {busy && (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none"
        />
      )}
      {busy ? busyLabel : children}
    </button>
  )
}
