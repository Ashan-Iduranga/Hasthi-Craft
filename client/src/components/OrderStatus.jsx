// Coloured status label for an order. The word is always shown, so the
// colour is never the only clue.
const STYLES = {
  pending: { label: 'Order received', className: 'bg-brass/15 text-ink' },
  processing: { label: 'Being packed', className: 'bg-brass/15 text-ink' },
  shipped: { label: 'On the way', className: 'bg-sky-100 text-sky-900' },
  delivered: { label: 'Delivered', className: 'bg-leaf/15 text-leaf' },
  cancelled: { label: 'Cancelled', className: 'bg-red-100 text-red-800' },
}

// label: optional text to show instead of the customer-facing one (the admin panel uses plain names)
export default function OrderStatus({ status, label }) {
  const style = STYLES[status] ?? { label: status, className: 'bg-sand text-ink' }
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${style.className}`}>
      {label ?? style.label}
    </span>
  )
}

// "65f1c2…a9b3" -> "#A9B3C1D2": a short, readable order number
// eslint-disable-next-line react-refresh/only-export-components
export const orderNumber = (id) => `#${String(id).slice(-8).toUpperCase()}`

const dateFormat = new Intl.DateTimeFormat('en-LK', { day: 'numeric', month: 'short', year: 'numeric' })
// eslint-disable-next-line react-refresh/only-export-components
export const formatDate = (iso) => dateFormat.format(new Date(iso))
