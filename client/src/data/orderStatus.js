// Copy of server/config/orderStatus.js: which status an order may move to next
export const NEXT_STATUS = {
  pending: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
}

export const ORDER_STATUSES = Object.keys(NEXT_STATUS)

// Plain names for the admin panel (customers see friendlier ones in OrderStatus.jsx)
export const ADMIN_STATUS_LABELS = {
  pending: 'Pending',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

// Button text for moving an order to each status
export const STATUS_ACTIONS = {
  processing: 'Mark as processing',
  shipped: 'Mark as shipped',
  delivered: 'Mark as delivered',
  cancelled: 'Cancel order',
}
