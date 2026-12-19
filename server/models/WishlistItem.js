const mongoose = require('mongoose');

// One saved product for one customer, with an optional private note
// (e.g. "for Amma's birthday"). Only the customer who saved it can see it.
const wishlistItemSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    note: { type: String, trim: true, maxlength: 200, default: '' },
  },
  { timestamps: true }
);

// A product can be saved once per customer; the list is shown newest first
wishlistItemSchema.index({ user: 1, product: 1 }, { unique: true });
wishlistItemSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('WishlistItem', wishlistItemSchema);
