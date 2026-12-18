const express = require('express');
const { getCart, saveCart } = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getCart);
router.put('/', saveCart);

module.exports = router;
