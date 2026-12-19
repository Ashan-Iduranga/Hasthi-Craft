// Fill the database with the sample products.
//   npm run seed          -> deletes all products, then inserts the 24 seed products
//   npm run seed:destroy  -> only deletes all products
// Reviews and wishlist items are deleted too (they belong to the old products). Users, carts and orders are not touched.

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env'), quiet: true });

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Product = require('../models/Product');
const Review = require('../models/Review');
const WishlistItem = require('../models/WishlistItem');
const products = require('./products');

async function run() {
  const destroyOnly = process.argv.includes('--destroy');
  await connectDB();

  try {
    const { deletedCount } = await Product.deleteMany({});
    const { deletedCount: reviewCount } = await Review.deleteMany({});
    const { deletedCount: savedCount } = await WishlistItem.deleteMany({});
    console.log(`Removed ${deletedCount} existing products, ${reviewCount} reviews and ${savedCount} wishlist items`);

    if (!destroyOnly) {
      const inserted = await Product.insertMany(products);
      console.log(`Inserted ${inserted.length} products`);
    }
  } catch (error) {
    console.error(`Seeding failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

run().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
