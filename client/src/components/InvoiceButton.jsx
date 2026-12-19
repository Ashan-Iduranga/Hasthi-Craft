import { useState } from 'react'
import { downloadInvoice } from '../api/client.js'
import { notify } from '../utils/notify.js'
import { DownloadIcon } from './Icons.jsx'
import { orderNumber } from './OrderStatus.jsx'

const STYLES = {
  // Outlined pill with a label (order page, admin)
  pill: 'min-h-11 gap-2 rounded-full border border-line bg-paper px-5 text-sm font-medium hover:border-ink-soft hover:bg-sand',
  // Solid pill for the "order placed" banner
  solid: 'min-h-11 gap-2 rounded-full bg-leaf px-5 text-sm font-medium text-white hover:bg-leaf/90',
  // Icon only, for the rows in My orders (still a 44px target)
  icon: 'size-11 rounded-full text-ink-soft hover:bg-sand hover:text-ink',
}

// Downloads an order's PDF invoice. Shows a spinner while the PDF is made
// and a pop-up note if it fails.
export default function InvoiceButton({ orderId, admin = false, variant = 'pill', className = '' }) {
  const [busy, setBusy] = useState(false)
  const label = `Download invoice for order ${orderNumber(orderId)}`

  async function handleClick() {
    setBusy(true)
    try {
      await downloadInvoice(orderId, { admin })
    } catch (error) {
      notify.error(error.message || 'We couldn’t make the invoice. Please try again.', { id: 'invoice-error' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      aria-busy={busy}
      aria-label={variant === 'icon' ? label : undefined}
      title={variant === 'icon' ? 'Download invoice' : undefined}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center transition-colors disabled:cursor-wait disabled:opacity-70 ${STYLES[variant]} ${className}`}
    >
      {busy ? (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-current/30 border-t-current motion-reduce:animate-none"
        />
      ) : (
        <DownloadIcon className="size-5" />
      )}
      {variant !== 'icon' && <span>{busy ? 'Preparing invoice…' : 'Download invoice'}</span>}
    </button>
  )
}
