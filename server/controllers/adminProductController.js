const mongoose = require('mongoose');
const Product = require('../models/Product');
const { lowStockFilter, soldOutFilter } = require('../config/stock');
const { CATEGORIES } = require('../models/Product');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Review = require('../models/Review');
const WishlistItem = require('../models/WishlistItem');

const LIMITS = { nameMax: 80, descriptionMin: 10, descriptionMax: 1000, originMax: 60, priceMax: 10_000_000, stockMax: 9999 };

const isWholeNumber = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;

// "Brass Elephant (Large)" -> "brass-elephant-large"
function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

// Adds -2, -3 ... until the slug is free
async function uniqueSlug(name) {
  const base = slugify(name) || 'product';
  let slug = base;
  for (let n = 2; await Product.exists({ slug }); n++) slug = `${base}-${n}`;
  return slug;
}

// Checks the product fields sent by the admin form.
// partial = true (editing): only the fields that were sent are checked.
// Returns { data } with the cleaned fields, or { error }.
function readProduct(body = {}, { partial = false } = {}) {
  const data = {};
  const has = (field) => body[field] !== undefined;
  const need = (field) => !partial || has(field);

  if (need('name')) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (name.length < 2 || name.length > LIMITS.nameMax) {
      return { error: `Name must be 2 to ${LIMITS.nameMax} characters` };
    }
    data.name = name;
  }
  if (need('description')) {
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    if (description.length < LIMITS.descriptionMin || description.length > LIMITS.descriptionMax) {
      return { error: `Description must be ${LIMITS.descriptionMin} to ${LIMITS.descriptionMax} characters` };
    }
    data.description = description;
  }
  if (need('price')) {
    const price = Number(body.price);
    if (!isWholeNumber(price, 1, LIMITS.priceMax)) {
      return { error: 'Price must be a whole number of rupees, at least 1' };
    }
    data.price = price;
  }
  if (need('category')) {
    if (!CATEGORIES.includes(body.category)) return { error: 'Choose a category' };
    data.category = body.category;
  }
  if (need('stock')) {
    const stock = Number(body.stock);
    if (!isWholeNumber(stock, 0, LIMITS.stockMax)) {
      return { error: `Stock must be a whole number from 0 to ${LIMITS.stockMax}` };
    }
    data.stock = stock;
  }
  if (has('origin')) {
    const origin = typeof body.origin === 'string' ? body.origin.trim() : '';
    if (origin.length > LIMITS.originMax) return { error: `Origin can be at most ${LIMITS.originMax} characters` };
    data.origin = origin;
  }
  if (has('image')) {
    const image = typeof body.image === 'string' ? body.image.trim() : '';
    // A path inside the site (/images/...) or a full https:// address
    if (image && !/^(\/images\/[\w\-./]+|https:\/\/\S+)$/.test(image)) {
      return { error: 'Image must be a path like /images/products/name.jpg or an https:// address' };
    }
    data.image = image || '/images/placeholder.svg';
  }
  for (const flag of ['featured', 'isActive']) {
    if (has(flag)) {
      if (typeof body[flag] !== 'boolean') return { error: `${flag} must be true or false` };
      data[flag] = body[flag];
    }
  }
  return { data };
}

async function findProduct(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Product.findById(id);
}

// GET /api/admin/products?status=active|archived&q=mask
// Unlike the shop, this includes archived products.
async function listProducts(req, res) {
  const filter = {};
  if (req.query.status === 'active') filter.isActive = { $ne: false };
  if (req.query.status === 'archived') filter.isActive = false;
  // Stock alerts: products still in the shop that are low or sold out
  if (req.query.status === 'low') Object.assign(filter, lowStockFilter);
  if (req.query.status === 'soldout') Object.assign(filter, soldOutFilter);

  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 60) : '';
  if (q) {
    // Escape regex characters so a search for "(3)" is taken literally
    const pattern = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: pattern }, { slug: pattern }, { origin: pattern }];
  }

  const products = await Product.find(filter).sort({ _id: 1 });
  res.json(products);
}

// GET /api/admin/products/:id
async function getProduct(req, res) {
  const product = await findProduct(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
}

// POST /api/admin/products
async function createProduct(req, res) {
  const { data, error } = readProduct(req.body);
  if (error) return res.status(400).json({ message: error });

  const product = await Product.create({ ...data, slug: await uniqueSlug(data.name) });
  res.status(201).json(product);
}

// PATCH /api/admin/products/:id  (any of the fields; also used to archive and restore)
// The slug is kept, so links to the product keep working after a rename.
async function updateProduct(req, res) {
  const product = await findProduct(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });

  const { data, error } = readProduct(req.body, { partial: true });
  if (error) return res.status(400).json({ message: error });
  if (Object.keys(data).length === 0) return res.status(400).json({ message: 'Nothing to update' });

  product.set(data);
  await product.save();
  res.json(product);
}

// DELETE /api/admin/products/:id
// Only for products nobody has ordered yet; others must be archived so
// the order history stays complete.
async function deleteProduct(req, res) {
  const product = await findProduct(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });

  if (await Order.exists({ 'items.product': product._id })) {
    return res.status(409).json({
      message: 'This product is in past orders, so it can’t be deleted. Archive it instead to hide it from the shop.',
    });
  }

  await product.deleteOne();
  // Take it out of any saved carts and wishlists too, and delete its reviews
  await Cart.updateMany({}, { $pull: { items: { product: product._id } } });
  await Review.deleteMany({ product: product._id });
  await WishlistItem.deleteMany({ product: product._id });
  res.json({ message: 'Product deleted', _id: product._id });
}

module.exports = { listProducts, getProduct, createProduct, updateProduct, deleteProduct };
