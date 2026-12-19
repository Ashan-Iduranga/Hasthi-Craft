const mongoose = require('mongoose');
const Review = require('../models/Review');
const Product = require('../models/Product');

// Star counts and average for one product, e.g.
// { average: 4.3, count: 12, breakdown: { 5: 7, 4: 3, 3: 1, 2: 1, 1: 0 } }
async function summarize(productId) {
  const groups = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(String(productId)) } },
    { $group: { _id: '$rating', count: { $sum: 1 } } },
  ]);

  const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let count = 0;
  let total = 0;
  for (const { _id: stars, count: n } of groups) {
    breakdown[stars] = n;
    count += n;
    total += stars * n;
  }
  const average = count ? Math.round((total / count) * 10) / 10 : 0;
  return { average, count, breakdown };
}

// Recalculates the product's rating and numReviews from its reviews.
// Returns the summary so the caller can send it straight to the browser.
async function refreshProductRating(productId) {
  const summary = await summarize(productId);
  await Product.updateOne({ _id: productId }, { $set: { rating: summary.average, numReviews: summary.count } });
  return summary;
}

module.exports = { summarize, refreshProductRating };
