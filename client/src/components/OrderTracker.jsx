import { CheckIcon, CloseIcon } from './Icons.jsx'

// The steps a delivered order goes through, in customer words
const STEPS = [
  { status: 'pending', label: 'Order received' },
  { status: 'processing', label: 'Being packed' },
  { status: 'shipped', label: 'On the way' },
  { status: 'delivered', label: 'Delivered' },
]

const when = new Intl.DateTimeFormat('en-LK', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

// When the order reached each status. Orders placed before the history was
// kept only know when they were placed and when they last changed.
function reachedAt(order) {
  const times = {}
  for (const step of order.statusHistory ?? []) times[step.status] = step.at
  times.pending ??= order.createdAt
  times[order.status] ??= order.updatedAt
  return times
}

// Progress tracker on the customer's order page: a vertical list on phones,
// a row of steps from the sm breakpoint. Based on the HyperUI "Steps" timeline.
export default function OrderTracker({ order }) {
  const times = reachedAt(order)
  const cancelled = order.status === 'cancelled'

  // How far the order got. A cancelled order stops at the last step it reached.
  const reachedIndex = cancelled
    ? Math.max(0, ...STEPS.map((step, i) => (times[step.status] ? i : 0)))
    : STEPS.findIndex((step) => step.status === order.status)

  const steps = cancelled
    ? [...STEPS.slice(0, reachedIndex + 1), { status: 'cancelled', label: 'Cancelled' }]
    : STEPS

  return (
    <section aria-labelledby="tracker-heading" className="mt-8 rounded-2xl border border-line bg-paper p-5 sm:p-6">
      <h2 id="tracker-heading" className="font-semibold">
        {cancelled ? 'This order was cancelled' : order.status === 'delivered' ? 'Delivered' : 'Track your order'}
      </h2>
      <p className="mt-1 text-sm text-ink-soft">{hint(order.status)}</p>

      <ol className="mt-6 flex flex-col sm:flex-row">
        {steps.map((step, i) => {
          const isCancel = step.status === 'cancelled'
          const done = isCancel || i <= reachedIndex
          const current = isCancel || (!cancelled && i === reachedIndex)
          const last = i === steps.length - 1
          const time = times[step.status]
          return (
            <li
              key={step.status}
              aria-current={current ? 'step' : undefined}
              className="relative flex gap-4 pb-6 last:pb-0 sm:flex-1 sm:flex-col sm:items-center sm:gap-3 sm:pb-0 sm:text-center"
            >
              {/* Line to the next step: down on phones, across from sm */}
              {!last && (
                <span
                  aria-hidden="true"
                  className={`absolute top-9 bottom-1 left-[15px] w-0.5 rounded-full sm:top-[15px] sm:right-[calc(-50%+1.5rem)] sm:bottom-auto sm:left-[calc(50%+1.5rem)] sm:h-0.5 sm:w-auto ${
                    i < reachedIndex ? 'bg-leaf' : 'bg-line'
                  }`}
                />
              )}
              <StepDot
                state={isCancel ? 'cancel' : current && step.status !== 'delivered' ? 'current' : done ? 'done' : 'todo'}
                number={i + 1}
              />
              <div className="min-w-0 pt-1 sm:pt-0">
                <p className={`text-sm font-medium ${done ? 'text-ink' : 'text-ink-soft'}`}>{step.label}</p>
                <p className="mt-0.5 text-sm text-ink-soft tabular-nums">
                  {time ? <time dateTime={time}>{when.format(new Date(time))}</time> : 'Not yet'}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function StepDot({ state, number }) {
  if (state === 'cancel') {
    return (
      <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full bg-red-700 text-white">
        <CloseIcon className="size-4" />
      </span>
    )
  }
  if (state === 'done') {
    return (
      <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full bg-leaf text-white">
        <CheckIcon className="size-4" />
      </span>
    )
  }
  if (state === 'current') {
    return (
      <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-leaf bg-paper text-leaf">
        <CheckIcon className="size-4" />
      </span>
    )
  }
  return (
    <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border border-line bg-paper text-xs font-semibold text-ink-soft">
      {number}
    </span>
  )
}

function hint(status) {
  switch (status) {
    case 'pending':
      return 'We have your order. You can still cancel it until we start packing.'
    case 'processing':
      return 'A maker is wrapping your pieces for the trip.'
    case 'shipped':
      return 'Your parcel is with the courier. They’ll call before arriving.'
    case 'delivered':
      return 'Your parcel has arrived. We hope you enjoy your handmade pieces.'
    case 'cancelled':
      return 'Nothing is due, and the pieces went back to the shop.'
    default:
      return ''
  }
}
