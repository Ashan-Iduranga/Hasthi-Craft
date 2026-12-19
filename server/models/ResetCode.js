const mongoose = require('mongoose');

// A one-time code for "Forgot password". One per user: asking again replaces it.
// Only a hash of the code is stored, so a database leak does not reveal codes.
const resetCodeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 }, // wrong guesses so far
  sentAt: { type: Date, default: Date.now }, // for the "wait before asking again" rule
  // MongoDB deletes the document by itself once this time has passed (TTL index)
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

module.exports = mongoose.model('ResetCode', resetCodeSchema);
