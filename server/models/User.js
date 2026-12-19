const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// A saved delivery address. Same fields as an order's address, plus an
// optional label ("Home", "Office") and whether it is picked first at checkout.
const addressSchema = new mongoose.Schema({
  label: { type: String, trim: true, maxlength: 30, default: '' },
  fullName: { type: String, required: true, trim: true, maxlength: 60 },
  line1: { type: String, required: true, trim: true, maxlength: 120 },
  city: { type: String, required: true, trim: true, maxlength: 60 },
  postalCode: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  isDefault: { type: Boolean, default: false },
});

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 60,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      // Never send the password hash back in queries unless asked for explicitly
      select: false,
    },
    role: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer',
    },
    // Up to 5 saved delivery addresses (see controllers/profileController.js)
    addresses: { type: [addressSchema], default: [] },
    // Goes up by one when the password changes. Every login token carries the
    // number it was made with, so older tokens (other devices) stop working.
    tokenVersion: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Hash the password before saving, but only when it was set or changed.
// Mongoose 9 pre hooks use async functions (no next() callback).
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare a plain-text password (from the login form) with the stored hash
userSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
