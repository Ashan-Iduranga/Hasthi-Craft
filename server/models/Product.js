const mongoose = require('mongoose');

// Category ids used in URLs and the database. Display names live in the client.
const CATEGORIES = [
  'masks',
  'batik-handloom',
  'brassware',
  'wood-lacquer',
  'pottery-clay',
  'gifts-spices',
];

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    // URL-friendly id, e.g. "raksha-wooden-mask"
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true },
    // Price in Sri Lankan rupees (whole numbers)
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, enum: CATEGORIES },
    // Path served by the client, e.g. /images/products/raksha-wooden-mask.jpg
    image: { type: String, default: '/images/placeholder.svg' },
    stock: { type: Number, required: true, min: 0, default: 0 },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    numReviews: { type: Number, min: 0, default: 0 },
    // Town or region known for this craft, e.g. Ambalangoda
    origin: { type: String, trim: true },
    featured: { type: Boolean, default: false },
    // Soft delete: archived products (false) are hidden from the shop but
    // stay in the database, so past orders and the admin panel still find them
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ category: 1 });
productSchema.index({ isActive: 1 });

module.exports = mongoose.model('Product', productSchema);
module.exports.CATEGORIES = CATEGORIES;
