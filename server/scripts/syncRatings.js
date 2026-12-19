// Recalculates every product's rating and review count from the real reviews.
// Run once after upgrading to reviews (the old seed had made-up numbers):
//   npm run sync-ratings

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env'), quiet: true });

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Product = require('../models/Product');
const { refreshProductRating } = require('../utils/ratings');

async function run() {
  await connectDB();
  try {
    const products = await Product.find().select('_id');
    for (const product of products) await refreshProductRating(product._id);
    console.log(`Updated the rating of ${products.length} products from their reviews.`);
  } finally {
    await mongoose.disconnect();
  }
}

run().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
