const jwt = require('jsonwebtoken');

// Only accept tokens signed with this algorithm (protects against "alg" swapping)
const ALGORITHM = 'HS256';

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is missing. Set it in .env.');
  return secret;
}

// The example value from .env.example, and other secrets too short to be safe
const EXAMPLE_SECRET = 'change-me-to-a-long-random-string';
const MIN_LENGTH = 32;

// Called when the server starts. In production a weak secret stops the server;
// while developing it only prints a warning.
function checkSecret({ strict }) {
  const secret = getSecret();
  if (secret !== EXAMPLE_SECRET && secret.length >= MIN_LENGTH) return;
  const problem = `JWT_SECRET is ${secret === EXAMPLE_SECRET ? 'still the example value' : 'too short'}. Use at least ${MIN_LENGTH} random characters, e.g. from: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`;
  if (strict) throw new Error(problem);
  console.warn(`Warning: ${problem}`);
}

// Creates a login token that holds the user's id and token version
// (see tokenVersion in models/User.js)
function signToken(userId, version = 0) {
  return jwt.sign({ sub: String(userId), v: version }, getSecret(), {
    algorithm: ALGORITHM,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

// Returns the token's payload, or throws if it is invalid or expired
function verifyToken(token) {
  return jwt.verify(token, getSecret(), { algorithms: [ALGORITHM] });
}

module.exports = { signToken, verifyToken, checkSecret };
