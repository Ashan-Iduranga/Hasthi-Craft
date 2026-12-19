const mongoose = require('mongoose');
const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { summarize, refreshProductRating } = require('../utils/ratings');

// "Kamala Silva" -> "Kamala S." (reviews are public, so no full surnames)
function shortName(name = '') {
  const [first, ...rest] = name.trim().split(/\s+/);
  const last = rest.pop();
  return last ? `${first} ${last[0].toUpperCase()}.` : first || 'Customer';
}

// The review fields the browser needs
function toClient(review, verifiedUsers = new Set()) {
  const userId = String(review.user?._id ?? review.user);
  return {
    _id: review._id,
    rating: review.rating,
    title: review.title,
    comment: review.comment,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
    userId,
    author: review.user?.name ? shortName(review.user.name) : 'Former customer',
    // Has an order with this product that was not cancelled
    verified: verifiedUsers.has(userId),
  };
}

async function buyersOf(productId) {
  const ids = await Order.distinct('user', { 'items.product': productId, status: { $ne: 'cancelled' } });
  return new Set(ids.map(String));
}

// Checks { rating, title, comment }. Returns { data } or { error }.
function readReview(body = {}) {
  const rating = Number(body.rating);
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const comment = typeof body.comment === 'string' ? body.comment.trim() : '';

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: 'Choose from 1 to 5 stars' };
  if (title.length > 80) return { error: 'The title can be at most 80 characters' };
  if (comment.length < 10 || comment.length > 1000) {
    return { error: 'Your review needs 10 to 1,000 characters' };
  }
  return { data: { rating, title, comment } };
}

// Products customers can see (archived ones are hidden, so are their reviews)
const findShopProduct = (slug) =>
  Product.findOne({ slug: String(slug).toLowerCase(), isActive: { $ne: false } }).select('_id');

// GET /api/products/:slug/reviews  (newest first)
async function listReviews(req, res) {
  const product = await findShopProduct(req.params.slug);
  if (!product) return res.status(404).json({ message: 'Product not found' });

  const [reviews, summary, buyers] = await Promise.all([
    Review.find({ product: product._id }).sort({ createdAt: -1 }).limit(200).populate('user', 'name'),
    summarize(product._id),
    buyersOf(product._id),
  ]);
  res.json({ summary, reviews: reviews.map((r) => toClient(r, buyers)) });
}

// POST /api/products/:slug/reviews  { rating, title, comment }
async function createReview(req, res) {
  const product = await findShopProduct(req.params.slug);
  if (!product) return res.status(404).json({ message: 'Product not found' });

  const { data, error } = readReview(req.body);
  if (error) return res.status(400).json({ message: error });

  const alreadyReviewed = { message: 'You’ve already reviewed this product. You can edit your review instead.' };
  if (await Review.exists({ product: product._id, user: req.user._id })) {
    return res.status(409).json(alreadyReviewed);
  }

  let review;
  try {
    review = await Review.create({ ...data, product: product._id, user: req.user._id });
  } catch (err) {
    // Two submits at the same moment: the unique index stops the second one
    if (err.code === 11000) return res.status(409).json(alreadyReviewed);
    throw err;
  }
  await review.populate('user', 'name');

  const [summary, buyers] = await Promise.all([refreshProductRating(product._id), buyersOf(product._id)]);
  res.status(201).json({ review: toClient(review, buyers), summary });
}

async function findReview(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Review.findById(id);
}

// PATCH /api/reviews/:id  { rating, title, comment }  (only the author)
async function updateReview(req, res) {
  const review = await findReview(req.params.id);
  if (!review) return res.status(404).json({ message: 'Review not found' });
  if (!review.user.equals(req.user._id)) {
    return res.status(403).json({ message: 'You can only edit your own reviews' });
  }

  const { data, error } = readReview(req.body);
  if (error) return res.status(400).json({ message: error });

  review.set(data);
  await review.save();
  await review.populate('user', 'name');

  const [summary, buyers] = await Promise.all([refreshProductRating(review.product), buyersOf(review.product)]);
  res.json({ review: toClient(review, buyers), summary });
}

// DELETE /api/reviews/:id  (the author, or an admin removing a bad review)
async function deleteReview(req, res) {
  const review = await findReview(req.params.id);
  if (!review) return res.status(404).json({ message: 'Review not found' });
  if (!review.user.equals(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'You can only delete your own reviews' });
  }

  await review.deleteOne();
  const summary = await refreshProductRating(review.product);
  res.json({ message: 'Review deleted', _id: review._id, summary });
}

// GET /api/reviews/recent  (public)
// Good recent reviews for the home page: 4 or 5 stars, products still in the shop
async function recentReviews(req, res) {
  const reviews = await Review.find({ rating: { $gte: 4 } })
    .sort({ createdAt: -1 })
    .limit(20)
    .populate('user', 'name')
    .populate('product', 'name slug isActive');
  const shown = reviews
    .filter((r) => r.product && r.product.isActive !== false)
    .slice(0, 3)
    .map((r) => ({
      _id: r._id,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      author: r.user?.name ? shortName(r.user.name) : 'Former customer',
      createdAt: r.createdAt,
      product: { name: r.product.name, slug: r.product.slug },
    }));
  res.json({ reviews: shown });
}

module.exports = { listReviews, createReview, updateReview, deleteReview, recentReviews, shortName };
