// Same rules as server/config/shipping.js. The server's numbers are the ones
// charged; these are only for showing the total before the order is placed.
export const FREE_SHIPPING_THRESHOLD = 15000
export const SHIPPING_FEE = 450

export function shippingFor(itemsTotal) {
  return itemsTotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
}
