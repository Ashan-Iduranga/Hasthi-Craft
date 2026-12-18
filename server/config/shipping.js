// Delivery charge rules (in LKR). The client shows the same numbers in
// client/src/utils/shipping.js, but the server's values are the ones that count.
const FREE_SHIPPING_THRESHOLD = 15000;
const SHIPPING_FEE = 450;

function shippingFor(itemsTotal) {
  return itemsTotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
}

module.exports = { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, shippingFor };
