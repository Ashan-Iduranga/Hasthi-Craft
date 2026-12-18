// Fill the database with the sample products.
//   npm run seed          -> deletes all products, then inserts the 24 seed products
//   npm run seed:destroy  -> only deletes all products
// Users, carts and orders are not touched.

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env'), quiet: true });

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Product = require('../models/Product');
const products = require('./products');

async function run() {
  const destroyOnly = process.argv.includes('--destroy');
  await connectDB();

  try {
    const { deletedCount } = await Product.deleteMany({});
    console.log(`Removed ${deletedCount} existing products`);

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

run();
