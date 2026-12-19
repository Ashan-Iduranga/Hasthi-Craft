// Starts the store on a port: `npm start` (Render) and `npm run server` (local).
// The app itself is built in app.js. On Vercel, api/index.js uses it instead.
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT} (${isProduction ? 'production' : 'development'})`);
    });
  })
  .catch((error) => {
    // The API can't work without a database, so stop with a clear message
    console.error(error.message);
    process.exit(1);
  });
