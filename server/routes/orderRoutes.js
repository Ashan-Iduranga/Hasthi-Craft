const express = require('express');
const { createOrder, getMyOrders, getOrderById, getInvoice, cancelOrder } = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Every order route needs a logged-in user
router.use(protect);

router.post('/', createOrder);
router.get('/mine', getMyOrders);
router.get('/:id', getOrderById);
router.get('/:id/invoice', getInvoice);
router.post('/:id/cancel', cancelOrder);

module.exports = router;
