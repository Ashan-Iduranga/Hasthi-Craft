const User = require('../models/User');
const { signToken } = require('../utils/token');

// The user fields that are safe to send to the browser
function publicUser(user) {
  return { _id: user._id, name: user.name, email: user.email, role: user.role };
}

const clean = (value) => (typeof value === 'string' ? value.trim() : '');

// POST /api/auth/register  { name, email, password }
async function register(req, res) {
  const name = clean(req.body?.name);
  const email = clean(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }
  // bcrypt only looks at the first 72 bytes, so longer passwords would be cut short silently
  if (Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: 'Use at most 72 characters for your password' });
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({ message: 'An account with this email already exists' });
  }

  // The password is hashed by the pre-save hook in models/User.js
  const user = await User.create({ name, email, password });
  res.status(201).json({ token: signToken(user._id, user.tokenVersion), user: publicUser(user) });
}

// POST /api/auth/login  { email, password }
async function login(req, res) {
  const email = clean(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  // password has select:false, so ask for it explicitly here
  const user = await User.findOne({ email }).select('+password');

  // Same message for "no such email" and "wrong password", so the form
  // does not reveal which emails have accounts
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: 'Email or password is incorrect' });
  }

  res.json({ token: signToken(user._id, user.tokenVersion), user: publicUser(user) });
}

// GET /api/auth/me  (needs a token)
function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

module.exports = { register, login, me, publicUser };
