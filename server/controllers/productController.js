const Product = require('../models/Product');
const { CATEGORIES } = require('../models/Product');

// GET /api/products?category=masks&featured=true
async function getProducts(req, res, next) {
  try {
    // Archived products are hidden ($ne also matches products saved before isActive existed)
    const filter = { isActive: { $ne: false } };
    const { category, featured } = req.query;

    if (category) {
      if (!CATEGORIES.includes(category)) {
        return res.status(400).json({ message: `Unknown category "${category}"` });
      }
      filter.category = category;
    }
    if (featured === 'true') filter.featured = true;

    // _id order = the order products were added, so the seed's category order is kept
    const products = await Product.find(filter).sort({ _id: 1 });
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
