// Delivery estimate for the product page: 2 to 4 working days (no Sunday deliveries).
// It's an estimate, and the page says so.
const MIN_DAYS = 2
const MAX_DAYS = 4

function addWorkingDays(from, days) {
  const date = new Date(from)
  let added = 0
  while (added < days) {
    date.setDate(date.getDate() + 1)
    if (date.getDay() !== 0) added++ // 0 = Sunday
  }
  return date
}

const dayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

// e.g. { from: "Mon 21 Dec", to: "Wed 23 Dec" }
export function deliveryWindow(today = new Date()) {
  return {
    from: dayFormat.format(addWorkingDays(today, MIN_DAYS)),
    to: dayFormat.format(addWorkingDays(today, MAX_DAYS)),
  }
}
