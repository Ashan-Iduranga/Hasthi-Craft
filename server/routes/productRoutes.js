const express = require('express');
const { getProducts, getProductBySlug } = require('../controllers/productController');
const { listReviews, createReview } = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', getProducts);
router.get('/:slug', getProductBySlug);
router.get('/:slug/reviews', listReviews);
router.post('/:slug/reviews', protect, createReview);

module.exports = router;
