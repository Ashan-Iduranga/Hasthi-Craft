const mongoose = require('mongoose');

// One shared connection attempt. On Vercel a warm function handles many
// requests, so later requests reuse this instead of connecting again.
let connecting = null;

// Connects to MongoDB using the MONGODB_URI value from .env.
// Throws with a clear message when it can't. server.js stops the process
// (the API can't work without a database); on Vercel the request gets a 500
// and the next request tries again.
function connectDB() {
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose.connection);
  if (connecting) return connecting;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    return Promise.reject(new Error('MONGODB_URI is missing. Copy .env.example to .env and set it.'));
  }

  connecting = mongoose
    .connect(uri)
    .then((conn) => {
      console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
      return conn.connection;
    })
    .catch((error) => {
      connecting = null; // let the next call try again
      throw new Error(`MongoDB connection failed: ${error.message}. Is MongoDB running, and is MONGODB_URI correct?`);
    });
  return connecting;
}

module.exports = connectDB;
