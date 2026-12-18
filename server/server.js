const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const express = require('express');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const productRoutes = require('./routes/productRoutes');
const authRoutes = require('./routes/authRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';

// Read JSON request bodies (login forms, cart updates, orders)
app.use(express.json());

// ---------- API routes ----------
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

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
    return res.status(409).json({ message: 'An account with this email already exists' });
  }

  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    message: status === 500 ? 'Something went wrong on the server' : err.message,
  });
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT} (${isProduction ? 'production' : 'development'})`);
  });
});
