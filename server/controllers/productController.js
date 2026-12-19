const Product = require('../models/Product');
const { CATEGORIES } = require('../models/Product');

// Sort options for the shop page. Ties fall back to the seed order (_id).
const SORTS = {
  featured: { featured: -1, _id: 1 },
  'price-asc': { price: 1, _id: 1 },
  'price-desc': { price: -1, _id: 1 },
  rating: { rating: -1, numReviews: -1, _id: 1 },
  newest: { createdAt: -1, _id: -1 },
};

// Text from the search box is matched literally, not as a pattern
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/products?category=masks&featured=true&q=brass&sort=price-asc&limit=8
async function getProducts(req, res, next) {
  try {
    // Archived products are hidden ($ne also matches products saved before isActive existed)
    const filter = { isActive: { $ne: false } };
    const { category, featured } = req.query;
    const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 60) : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : '';
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 0, 0), 50);

    if (sort && !SORTS[sort]) {
      return res.status(400).json({ message: `Unknown sort "${sort}"` });
    }
    // Search: name, village or category, any case
    if (q) {
      const pattern = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ name: pattern }, { origin: pattern }, { category: pattern }, { description: pattern }];
    }

    if (category) {
      if (!CATEGORIES.includes(category)) {
        return res.status(400).json({ message: `Unknown category "${category}"` });
      }
      filter.category = category;
    }
    if (featured === 'true') filter.featured = true;

    // Default: _id order = the order products were added, so the seed's category order is kept
    let query = Product.find(filter).sort(SORTS[sort] ?? { _id: 1 });
    if (limit) query = query.limit(limit);
    const products = await query;
    res.json(products);
  } catch (error) {
    next(error);
  }
}

// GET /api/products/:slug
async function getProductBySlug(req, res, next) {
  try {
    const product = await Product.findOne({ slug: req.params.slug.toLowerCase(), isActive: { $ne: false } });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    next(error);
  }
}

module.exports = { getProducts, getProductBySlug };
