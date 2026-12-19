const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Sends the cart in the same shape the React cart uses, with current
// prices and stock from the database. Deleted and archived products are left out.
function toClientItems(cart) {
  if (!cart) return [];
  return cart.items
    .filter((item) => item.product && item.product.isActive !== false)
    .map(({ product, quantity }) => ({
      _id: product._id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.image,
      stock: product.stock,
      quantity: Math.min(quantity, Math.max(product.stock, 1)),
    }));
}

// GET /api/cart
async function getCart(req, res) {
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  res.json({ items: toClientItems(cart) });
}

// PUT /api/cart  { items: [{ product, quantity }] }
// Replaces the saved cart with the browser's cart.
async function saveCart(req, res) {
  const rawItems = req.body?.items;
  if (!Array.isArray(rawItems) || rawItems.length > 50) {
    return res.status(400).json({ message: 'Invalid cart' });
  }

  // Keep only real products, join repeats, and keep quantities between 1 and 99
  const quantities = new Map();
  for (const item of rawItems) {
    const id = String(item?.product ?? '');
    const quantity = Number(item?.quantity);
    if (!mongoose.isValidObjectId(id) || !Number.isInteger(quantity) || quantity < 1) continue;
    quantities.set(id, Math.min((quantities.get(id) || 0) + quantity, 99));
  }

  const existing = await Product.find({
    _id: { $in: [...quantities.keys()] },
    isActive: { $ne: false },
  }).select('_id');
  const items = existing.map((p) => ({ product: p._id, quantity: quantities.get(String(p._id)) }));

  const cart = await Cart.findOneAndUpdate(
    { user: req.user._id },
    { $set: { items } },
    { returnDocument: 'after', upsert: true }
  ).populate('items.product');

  res.json({ items: toClientItems(cart) });
}

module.exports = { getCart, saveCart };
