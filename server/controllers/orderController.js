const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const { shippingFor } = require('../config/shipping');

const clean = (value) => (typeof value === 'string' ? value.trim() : '');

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

// Checks the delivery address. Returns { address } or { error }.
function readAddress(raw = {}) {
  const address = {
    fullName: clean(raw.fullName),
    line1: clean(raw.line1),
    city: clean(raw.city),
    postalCode: clean(raw.postalCode),
    // Keep digits and a leading +, so "077 123 4567" becomes "0771234567"
    phone: clean(raw.phone).replace(/[\s-]/g, ''),
  };

  if (!address.fullName || !address.line1 || !address.city) {
    return { error: 'Please fill in your name, address and city' };
  }
  if (!/^\d{5}$/.test(address.postalCode)) {
    return { error: 'Postal code must be 5 digits' };
  }
  if (!/^(\+94|0)\d{9}$/.test(address.phone)) {
    return { error: 'Enter a Sri Lankan phone number, e.g. 077 123 4567' };
  }
  return { address };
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
      { new: true }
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
    if (!product) {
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
    });
  } catch (err) {
    await releaseStock(lines);
    throw err;
  }

  // The order is placed, so the saved cart starts empty again
  await Cart.updateOne({ user: req.user._id }, { $set: { items: [] } });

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

module.exports = { createOrder, getMyOrders, getOrderById };
