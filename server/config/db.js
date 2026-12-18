const mongoose = require('mongoose');

// Connects to MongoDB using the MONGODB_URI value from .env.
// If the connection fails we stop the process with a clear message,
// because the API cannot work without a database.
async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error('MONGODB_URI is missing. Copy .env.example to .env and set it.');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    console.error('Is MongoDB running, and is MONGODB_URI in .env correct?');
    process.exit(1);
  }
}

module.exports = connectDB;
