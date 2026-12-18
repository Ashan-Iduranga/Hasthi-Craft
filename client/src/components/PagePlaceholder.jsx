import { Link } from 'react-router'

// Temporary page body for routes that will be built in later steps
export default function PagePlaceholder({ title, children }) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">{title}</h1>
      <p className="mt-3 text-ink-soft">{children ?? 'This page is coming soon.'}</p>
      <Link
        to="/"
        className="mt-8 inline-flex min-h-11 items-center rounded-lg bg-clay px-5 text-sm font-medium text-white transition-colors hover:bg-clay-dark"
      >
        Back to the shop
      </Link>
    </section>
  )
}
