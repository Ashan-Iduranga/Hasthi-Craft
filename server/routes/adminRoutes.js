const express = require('express');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/admin');
const products = require('../controllers/adminProductController');
const orders = require('../controllers/adminOrderController');

const router = express.Router();

// Every admin route needs a logged-in user with the admin role
router.use(protect, adminOnly);

router.get('/summary', orders.getSummary);
router.get('/stock-alerts', orders.getStockAlerts);

router.get('/products', products.listProducts);
router.post('/products', products.createProduct);
router.get('/products/:id', products.getProduct);
router.patch('/products/:id', products.updateProduct);
router.delete('/products/:id', products.deleteProduct);

router.get('/orders', orders.listOrders);
router.get('/orders/:id', orders.getOrder);
router.get('/orders/:id/invoice', orders.getInvoice);
router.patch('/orders/:id/status', orders.updateStatus);

module.exports = router;
