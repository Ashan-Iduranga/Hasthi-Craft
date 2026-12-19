const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const { shippingFor } = require('../config/shipping');
const { readAddress } = require('../utils/address');
const { sendInvoice } = require('../utils/invoicePdf');
const { emailOrderPlaced, emailOrderUpdate } = require('../utils/orderEmails');

// Turns the request's item list into [{ productId, quantity }], joining repeats.
// Returns null if the list is unusable.
function readItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 50) return null;

  const quantities = new Map();
  for (const item of rawItems) {
    const id = String(item?.product ?? '');
    const quantity = Number(item?.quantity);
    if (!mongoose.isValidObjectId(id) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return null;
    }
    quantities.set(id, (quantities.get(id) || 0) + quantity);
  }
  return [...quantities].map(([productId, quantity]) => ({ productId, quantity }));
}

// Takes stock away for each item, but only if enough is left.
// If any item fails, the stock already taken is put back, so a failed
// order never leaves the shop with missing stock.
async function reserveStock(lines) {
  const reserved = [];
  for (const line of lines) {
    const updated = await Product.findOneAndUpdate(
      { _id: line.product._id, stock: { $gte: line.quantity } },
      { $inc: { stock: -line.quantity } },
      { returnDocument: 'after' }
    );
    if (!updated) {
      await releaseStock(reserved);
      return line.product;
    }
    reserved.push(line);
  }
  return null;
}

async function releaseStock(lines) {
  await Promise.all(
    lines.map((line) => Product.updateOne({ _id: line.product._id }, { $inc: { stock: line.quantity } }))
  );
}

// POST /api/orders  { items: [{ product, quantity }], shippingAddress }
async function createOrder(req, res) {
  const items = readItems(req.body?.items);
  if (!items) {
    return res.status(400).json({ message: 'Your cart is empty or has an invalid item' });
  }

  const { address, error } = readAddress(req.body?.shippingAddress);
  if (error) return res.status(400).json({ message: error });

  // Prices come from the database, never from the browser
  const products = await Product.find({ _id: { $in: items.map((i) => i.productId) } });
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const lines = [];
  for (const item of items) {
    const product = byId.get(item.productId);
    // Deleted or archived by an admin
    if (!product || product.isActive === false) {
      return res.status(409).json({ message: 'An item in your cart is no longer sold. Please remove it.' });
    }
    if (product.stock < item.quantity) {
      return res.status(409).json({
        message:
          product.stock === 0
            ? `${product.name} is sold out. Please remove it from your cart.`
            : `Only ${product.stock} of ${product.name} left. Please lower the quantity.`,
      });
    }
    lines.push({ product, quantity: item.quantity });
  }

  const soldOut = await reserveStock(lines);
  if (soldOut) {
    return res.status(409).json({
      message: `${soldOut.name} just sold out or has too few left. Please update your cart.`,
    });
  }

  const itemsTotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const shippingFee = shippingFor(itemsTotal);

  let order;
  try {
    order = await Order.create({
      user: req.user._id,
      items: lines.map(({ product, quantity }) => ({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity,
      })),
      shippingAddress: address,
      itemsTotal,
      shippingFee,
      totalAmount: itemsTotal + shippingFee,
      paymentMethod: 'cash_on_delivery',
      statusHistory: [{ status: 'pending', at: new Date() }],
    });
  } catch (err) {
    await releaseStock(lines);
    throw err;
  }

  // The order is placed, so the saved cart starts empty again
  await Cart.updateOne({ user: req.user._id }, { $set: { items: [] } });

  // Confirmation email with the PDF invoice (sent in the background)
  emailOrderPlaced(order, req.user);

  res.status(201).json(order);
}

// GET /api/orders/mine  (newest first)
async function getMyOrders(req, res) {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
}

// GET /api/orders/:id  (only the customer who placed it can see it)
async function getOrderById(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Order not found' });
  }
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
}

// POST /api/orders/:id/cancel
// Customers can cancel only while the order is still "pending" (not yet being packed).
// The stock goes back to the shop.
async function cancelOrder(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Order not found' });
  }
  // Only changes the order if it is still pending, so a customer and an admin
  // acting at the same moment can't both put the stock back
  const order = await Order.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id, status: 'pending' },
    { $set: { status: 'cancelled' }, $push: { statusHistory: { status: 'cancelled', at: new Date() } } },
    { returnDocument: 'after' }
  );

  if (!order) {
    const existing = await Order.findOne({ _id: req.params.id, user: req.user._id }).select('status');
    if (!existing) return res.status(404).json({ message: 'Order not found' });
    if (existing.status === 'cancelled') {
      return res.status(409).json({ message: 'This order is already cancelled.' });
    }
    return res.status(409).json({
      message: 'This order is already being packed or on its way, so it can’t be cancelled here. Please contact us.',
    });
  }

  await Promise.all(
    order.items.map((item) => Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } }))
  );
  emailOrderUpdate(order, req.user, { cancelledBy: 'customer' });

  res.json(order);
}

// GET /api/orders/:id/invoice  (PDF download, only for the customer who placed it)
async function getInvoice(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Order not found' });
  }
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  await sendInvoice(res, order);
}

module.exports = { createOrder, getMyOrders, getOrderById, getInvoice, cancelOrder };
