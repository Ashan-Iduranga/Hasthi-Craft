const mongoose = require('mongoose');
const WishlistItem = require('../models/WishlistItem');
const Product = require('../models/Product');

const MAX_ITEMS = 100;
const NOTE_MAX = 200;

// The fields the browser needs. Archived products stay on the list
// (marked available: false) so the customer can see what happened to them.
function toClient(item) {
  const p = item.product;
  return {
    productId: p._id,
    note: item.note,
    savedAt: item.createdAt,
    product: {
      _id: p._id,
      slug: p.slug,
      name: p.name,
      price: p.price,
      image: p.image,
      stock: p.stock,
      origin: p.origin,
      rating: p.rating,
      numReviews: p.numReviews,
    },
    available: p.isActive !== false,
  };
}

function readNote(body = {}) {
  if (body.note === undefined) return { note: undefined };
  if (typeof body.note !== 'string') return { error: 'The note must be text' };
  const note = body.note.trim();
  if (note.length > NOTE_MAX) return { error: `Keep the note to ${NOTE_MAX} characters` };
  return { note };
}

const validId = (id) => mongoose.isValidObjectId(id);

// GET /api/wishlist  (newest first; products deleted for good are left out)
async function getWishlist(req, res) {
  const items = await WishlistItem.find({ user: req.user._id }).sort({ createdAt: -1 }).populate('product');
  res.json({ items: items.filter((item) => item.product).map(toClient) });
}

// POST /api/wishlist  { productId, note? }
// Saving something already saved is fine: it answers 200 with the saved item.
async function addItem(req, res) {
  const productId = String(req.body?.productId ?? '');
  if (!validId(productId)) return res.status(400).json({ message: 'Choose a product to save' });

  const { note, error } = readNote(req.body);
  if (error) return res.status(400).json({ message: error });

  const product = await Product.findOne({ _id: productId, isActive: { $ne: false } }).select('_id');
  if (!product) return res.status(404).json({ message: 'Product not found' });

  const existing = await WishlistItem.findOne({ user: req.user._id, product: productId });
  if (existing) {
    if (note !== undefined && note !== existing.note) {
      existing.note = note;
      await existing.save();
    }
    await existing.populate('product');
    return res.json({ item: toClient(existing) });
  }

  if ((await WishlistItem.countDocuments({ user: req.user._id })) >= MAX_ITEMS) {
    return res.status(409).json({ message: `Your list is full (${MAX_ITEMS} items). Remove something first.` });
  }

  let item;
  try {
    item = await WishlistItem.create({ user: req.user._id, product: productId, note: note ?? '' });
  } catch (err) {
    // Two clicks at the same moment: the unique index lets only one through
    if (err.code !== 11000) throw err;
    item = await WishlistItem.findOne({ user: req.user._id, product: productId });
    await item.populate('product');
    return res.json({ item: toClient(item) });
  }
  await item.populate('product');
  res.status(201).json({ item: toClient(item) });
}

// PATCH /api/wishlist/:productId  { note }  (an empty note removes it)
async function updateNote(req, res) {
  if (!validId(req.params.productId)) return res.status(404).json({ message: 'Not on your list' });
  const { note, error } = readNote(req.body);
  if (error) return res.status(400).json({ message: error });
  if (note === undefined) return res.status(400).json({ message: 'Send a note (it can be empty)' });

  const item = await WishlistItem.findOneAndUpdate(
    { user: req.user._id, product: req.params.productId },
    { $set: { note } },
    { returnDocument: 'after' }
  ).populate('product');
  if (!item || !item.product) return res.status(404).json({ message: 'Not on your list' });
  res.json({ item: toClient(item) });
}

// DELETE /api/wishlist/:productId  (removing something not on the list is fine too)
async function removeItem(req, res) {
  if (validId(req.params.productId)) {
    await WishlistItem.deleteOne({ user: req.user._id, product: req.params.productId });
  }
  res.json({ message: 'Removed from your list', productId: req.params.productId });
}

module.exports = { getWishlist, addItem, updateNote, removeItem };
