// Vercel runs every file in api/ as a function. vercel.json sends all /api/*
// requests here, and Express routes them as usual. The React pages are served
// by Vercel's CDN straight from client/dist, so they never reach this function.
module.exports = require('../server/app');
