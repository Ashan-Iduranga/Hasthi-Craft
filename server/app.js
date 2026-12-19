// Builds the Express app: security headers, API routes, the built React
// files and the error handler. server.js starts it on a port (local, Render);
// api/index.js hands it to Vercel, which runs it as a function.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const express = require('express');
const helmet = require('helmet');
const mongoose = require('mongoose');
const { checkSecret } = require('./utils/token');
const connectDB = require('./config/db');
const productRoutes = require('./routes/productRoutes');
const authRoutes = require('./routes/authRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const profileRoutes = require('./routes/profileRoutes');

const app = express();
const isProduction = process.env.NODE_ENV === 'production';

// Stop at start-up rather than run with a weak JWT_SECRET (anyone could forge logins)
checkSecret({ strict: isProduction });

// Render and Vercel put one proxy in front of the app. Trusting it gives
// req.ip the visitor's real address, which the login rate limits count by.
if (isProduction) app.set('trust proxy', 1);

// Security headers: a Content Security Policy (only this site's own scripts run),
// no framing by other sites, HTTPS-only once visited, and no "X-Powered-By: Express"
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        // Product photos may be https:// addresses typed in the admin panel
        'img-src': ["'self'", 'data:', 'https:'],
        // Left off so the production build can still be tried on http://localhost
        'upgrade-insecure-requests': null,
      },
    },
  })
);

// Read JSON request bodies (login forms, cart updates, orders)
app.use(express.json());

// ---------- API routes ----------
app.get('/api/health', async (req, res) => {
  await connectDB().catch(() => {}); // the reply below says whether it worked
  res.json({
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// Every other API request needs the database. On a normal server this is
// already connected at start-up; on Vercel the first request connects.
app.use('/api', async (req, res, next) => {
  await connectDB();
  next();
});

app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/profile', profileRoutes);

// Any other /api path does not exist: answer with JSON, not the React page
app.use('/api', (req, res) => {
  res.status(404).json({ message: `API route not found: ${req.method} ${req.originalUrl}` });
});

// ---------- React app (production build) ----------
// In development Vite serves the React app on port 5173 and forwards /api here.
// In production Express serves the built files from client/dist.
if (isProduction) {
  const clientDist = path.join(__dirname, '..', 'client', 'dist');
  app.use(express.static(clientDist));
  // Express 5 wildcard syntax: send index.html for every other path,
  // so React Router can handle URLs like /products/raksha-wooden-mask on reload
  app.get('/*splat', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// ---------- Error handler ----------
// Express 5 sends errors thrown in async route handlers here automatically.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // Bad JSON in the request body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'The request body is not valid JSON' });
  }
  // Mongoose checks from the models (e.g. a too-long name)
  if (err.name === 'ValidationError') {
    const first = Object.values(err.errors)[0];
    return res.status(400).json({ message: first?.message || 'Invalid data' });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id' });
  }
  // Unique index clash, e.g. two sign-ups with the same email at the same moment
  if (err.code === 11000) {
    const message = err.keyPattern?.email ? 'An account with this email already exists' : 'This already exists';
    return res.status(409).json({ message });
  }

  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    message: status === 500 ? 'Something went wrong on the server' : err.message,
  });
});

module.exports = app;
