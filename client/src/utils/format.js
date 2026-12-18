const lkr = new Intl.NumberFormat('en-LK', {
  style: 'currency',
  currency: 'LKR',
  maximumFractionDigits: 0,
})

// 12500 -> "LKR 12,500"
export function formatLKR(amount) {
  return lkr.format(amount)
}
