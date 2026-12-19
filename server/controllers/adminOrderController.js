const mongoose = require('mongoose');
const Order = require('../models/Order');
const { sendInvoice } = require('../utils/invoicePdf');
const Product = require('../models/Product');
const { ORDER_STATUSES, canMoveTo } = require('../config/orderStatus');
const { LOW_STOCK, lowStockFilter, soldOutFilter } = require('../config/stock');
const { emailOrderUpdate } = require('../utils/orderEmails');

const PAGE_SIZE = 20;

// GET /api/admin/orders?status=pending&page=2  (newest first, 20 per page)
async function listOrders(req, res) {
  const filter = {};
  if (req.query.status) {
    if (!ORDER_STATUSES.includes(req.query.status)) {
      return res.status(400).json({ message: `Unknown status "${req.query.status}"` });
    }
    filter.status = req.query.status;
  }

  const total = await Order.countDocuments(filter);
  const pages = Math.max(Math.ceil(total / PAGE_SIZE), 1);
  const page = Math.min(Math.max(parseInt(req.query.page, 10) || 1, 1), pages);

  const orders = await Order.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE)
    .populate('user', 'name email');

  res.json({ orders, total, page, pages });
}

// GET /api/admin/orders/:id  (any customer's order)
async function getOrder(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Order not found' });
  }
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
}

// PATCH /api/admin/orders/:id/status  { status }
// Follows the steps in config/orderStatus.js. Cancelling puts the items back in stock.
async function updateStatus(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Order not found' });
  }
  const next = req.body?.status;
  if (!ORDER_STATUSES.includes(next)) {
    return res.status(400).json({ message: 'Choose a valid status' });
  }

  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (!canMoveTo(order.status, next)) {
    return res.status(409).json({ message: `An order that is ${order.status} can’t be marked ${next}` });
  }

  // Only update if nobody changed the status in the meantime, so two admins
  // cancelling at once can't put the stock back twice
  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: order.status },
    { $set: { status: next }, $push: { statusHistory: { status: next, at: new Date() } } },
    { returnDocument: 'after' }
  ).populate('user', 'name email');
  if (!updated) {
    return res.status(409).json({ message: 'This order was just changed by someone else. Reload and try again.' });
  }

  if (next === 'cancelled') {
    await Promise.all(
      order.items.map((item) => Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } }))
    );
  }

  // Tell the customer when the order is delivered or cancelled (sent in the background)
  if (next === 'delivered' || next === 'cancelled') {
    emailOrderUpdate(updated, updated.user, { cancelledBy: 'shop' });
  }

  res.json(updated);
}

// GET /api/admin/summary  (numbers for the dashboard)
async function getSummary(req, res) {
  const [activeProducts, archivedProducts, lowCount, soldOutCount, lowStock, statusCounts, revenue, recentOrders] =
    await Promise.all([
      Product.countDocuments({ isActive: { $ne: false } }),
      Product.countDocuments({ isActive: false }),
      Product.countDocuments(lowStockFilter),
      Product.countDocuments(soldOutFilter),
      // The first few for the dashboard list (sold out first)
      Product.find({ isActive: { $ne: false }, stock: { $lte: LOW_STOCK } })
        .sort({ stock: 1, name: 1 })
        .limit(10)
        .select('name slug image stock'),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      // Money from every order that was not cancelled
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name email'),
    ]);

  const ordersByStatus = Object.fromEntries(ORDER_STATUSES.map((status) => [status, 0]));
  for (const { _id, count } of statusCounts) ordersByStatus[_id] = count;

  res.json({
    products: {
      active: activeProducts,
      archived: archivedProducts,
      lowStock,
      lowStockLimit: LOW_STOCK,
      lowCount,
      soldOutCount,
    },
    orders: {
      total: Object.values(ordersByStatus).reduce((a, b) => a + b, 0),
      byStatus: ordersByStatus,
      revenue: revenue[0]?.total ?? 0,
    },
    recentOrders,
  });
}

// GET /api/admin/orders/:id/invoice  (the same PDF the customer downloads)
async function getInvoice(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Order not found' });
  }
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  await sendInvoice(res, order);
}

// GET /api/admin/stock-alerts  (small: the admin menu badge asks for it on every page)
async function getStockAlerts(req, res) {
  const [low, soldOut] = await Promise.all([
    Product.countDocuments(lowStockFilter),
    Product.countDocuments(soldOutFilter),
  ]);
  res.json({ low, soldOut, limit: LOW_STOCK });
}

module.exports = { listOrders, getOrder, getInvoice, updateStatus, getSummary, getStockAlerts };
