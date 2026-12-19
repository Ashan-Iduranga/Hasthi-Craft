// A product with this many or fewer left counts as "low on stock" in the admin panel.
// The client has the same number in client/src/data/stock.js.
const LOW_STOCK = 5;

// Mongo filters for products that are still sold in the shop
const lowStockFilter = { isActive: { $ne: false }, stock: { $gt: 0, $lte: LOW_STOCK } };
const soldOutFilter = { isActive: { $ne: false }, stock: { $lte: 0 } };

module.exports = { LOW_STOCK, lowStockFilter, soldOutFilter };
