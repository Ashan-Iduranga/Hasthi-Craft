const mongoose = require('mongoose');
const User = require('../models/User');
const ResetCode = require('../models/ResetCode');
const { signToken } = require('../utils/token');
const { readAddress } = require('../utils/address');
const { publicUser } = require('./authController');

const MAX_ADDRESSES = 5;
const EMAIL_RE = /^\S+@\S+\.\S+$/;
const clean = (value) => (typeof value === 'string' ? value.trim() : '');

// A wrong current password answers 400, not 401: the browser treats 401 as
// "session expired" and logs out, which is wrong for a typo in a form.

// ---------- Details ----------

// PATCH /api/profile  { name?, email?, currentPassword? }
// Changing the email needs the current password, so someone at an unlocked
// computer can't quietly move the account to their own email.
async function updateProfile(req, res) {
  const body = req.body || {};
  const user = await User.findById(req.user._id).select('+password');
  const changes = {};

  if (body.name !== undefined) {
    const name = clean(body.name);
    if (!name) return res.status(400).json({ message: 'Enter your name' });
    if (name.length > 60) return res.status(400).json({ message: 'Use at most 60 characters for your name' });
    if (name !== user.name) changes.name = name;
  }

  if (body.email !== undefined) {
    const email = clean(body.email).toLowerCase();
    if (!EMAIL_RE.test(email)) return res.status(400).json({ message: 'Enter an email like name@example.com' });
    if (email !== user.email) {
      const password = typeof body.currentPassword === 'string' ? body.currentPassword : '';
      if (!password) return res.status(400).json({ message: 'Enter your current password to change your email' });
      if (!(await user.comparePassword(password))) {
        return res.status(400).json({ message: 'Your current password is not right', field: 'currentPassword' });
      }
      if (await User.exists({ email, _id: { $ne: user._id } })) {
        return res.status(409).json({ message: 'Another account already uses this email' });
      }
      changes.email = email;
    }
  }

  if (Object.keys(changes).length === 0) return res.json({ user: publicUser(user), message: 'Nothing changed' });

  user.set(changes);
  await user.save();
  res.json({ user: publicUser(user), message: 'Your details are saved' });
}

// ---------- Password ----------

// PUT /api/profile/password  { currentPassword, newPassword }
// Answers with a new token: this browser stays logged in, older sessions are logged out.
async function changePassword(req, res) {
  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (!currentPassword) return res.status(400).json({ message: 'Enter your current password' });
  if (newPassword.length < 6) return res.status(400).json({ message: 'Use at least 6 characters for the new password' });
  // bcrypt only looks at the first 72 bytes
  if (Buffer.byteLength(newPassword) > 72) return res.status(400).json({ message: 'Use at most 72 characters' });
  if (newPassword === currentPassword) {
    return res.status(400).json({ message: 'Choose a password that is different from the current one' });
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    return res.status(400).json({ message: 'Your current password is not right', field: 'currentPassword' });
  }

  user.password = newPassword; // hashed by the pre-save hook
  user.tokenVersion = (user.tokenVersion ?? 0) + 1; // older login tokens stop working
  await user.save();
  await ResetCode.deleteMany({ user: user._id }); // an unused "forgot password" code stops working too
  res.json({ token: signToken(user._id, user.tokenVersion), user: publicUser(user), message: 'Your password is changed' });
}

// ---------- Saved addresses ----------

const toClientAddress = (a) => ({
  _id: a._id,
  label: a.label,
  fullName: a.fullName,
  line1: a.line1,
  city: a.city,
  postalCode: a.postalCode,
  phone: a.phone,
  isDefault: a.isDefault,
});

// Default first, then in the order they were added
const sortedAddresses = (user) =>
  [...user.addresses].sort((a, b) => Number(b.isDefault) - Number(a.isDefault)).map(toClientAddress);

// Exactly one default whenever there are addresses
function fixDefault(user, preferredId) {
  if (user.addresses.length === 0) return;
  const target =
    (preferredId && user.addresses.id(preferredId)) ||
    user.addresses.find((a) => a.isDefault) ||
    user.addresses[0];
  user.addresses.forEach((a) => {
    a.isDefault = a._id.equals(target._id);
  });
}

// GET /api/profile/addresses
async function listAddresses(req, res) {
  res.json({ addresses: sortedAddresses(req.user) });
}

// POST /api/profile/addresses  { label?, fullName, line1, city, postalCode, phone, isDefault? }
async function addAddress(req, res) {
  const { address, error } = readAddress(req.body, { withLabel: true });
  if (error) return res.status(400).json({ message: error });

  const user = await User.findById(req.user._id);
  if (user.addresses.length >= MAX_ADDRESSES) {
    return res.status(409).json({ message: `You can save up to ${MAX_ADDRESSES} addresses. Delete one first.` });
  }
  user.addresses.push({ ...address, isDefault: false });
  const added = user.addresses[user.addresses.length - 1];
  fixDefault(user, req.body?.isDefault === true ? added._id : null);
  await user.save();
  res.status(201).json({ address: toClientAddress(added), addresses: sortedAddresses(user) });
}

// PATCH /api/profile/addresses/:id  (all fields, or just { isDefault: true })
async function updateAddress(req, res) {
  const id = req.params.id;
  const user = await User.findById(req.user._id);
  const existing = mongoose.isValidObjectId(id) ? user.addresses.id(id) : null;
  if (!existing) return res.status(404).json({ message: 'Address not found' });

  const onlyDefault = Object.keys(req.body || {}).every((key) => key === 'isDefault');
  if (!onlyDefault) {
    const { address, error } = readAddress(req.body, { withLabel: true });
    if (error) return res.status(400).json({ message: error });
    existing.set(address);
  }
  if (req.body?.isDefault === true) fixDefault(user, existing._id);
  await user.save();
  res.json({ address: toClientAddress(existing), addresses: sortedAddresses(user) });
}

// DELETE /api/profile/addresses/:id  (if it was the default, the next one becomes default)
async function deleteAddress(req, res) {
  const id = req.params.id;
  const user = await User.findById(req.user._id);
  const existing = mongoose.isValidObjectId(id) ? user.addresses.id(id) : null;
  if (!existing) return res.status(404).json({ message: 'Address not found' });

  existing.deleteOne();
  fixDefault(user);
  await user.save();
  res.json({ addresses: sortedAddresses(user) });
}

module.exports = { updateProfile, changePassword, listAddresses, addAddress, updateAddress, deleteAddress };
