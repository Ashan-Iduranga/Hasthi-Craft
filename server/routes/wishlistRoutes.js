const express = require('express');
const { getWishlist, addItem, updateNote, removeItem } = require('../controllers/wishlistController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Every wishlist route is for the logged-in customer's own list
router.use(protect);

router.get('/', getWishlist);
router.post('/', addItem);
router.patch('/:productId', updateNote);
router.delete('/:productId', removeItem);

module.exports = router;
