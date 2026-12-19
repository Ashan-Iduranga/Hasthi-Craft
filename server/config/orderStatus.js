// Which status an order may move to next. Delivered and cancelled are final.
// The client has a copy of this list in client/src/data/orderStatus.js.
const NEXT_STATUS = {
  pending: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

const ORDER_STATUSES = Object.keys(NEXT_STATUS);

const canMoveTo = (from, to) => (NEXT_STATUS[from] || []).includes(to);

module.exports = { NEXT_STATUS, ORDER_STATUSES, canMoveTo };
