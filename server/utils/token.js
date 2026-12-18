const jwt = require('jsonwebtoken');

// Only accept tokens signed with this algorithm (protects against "alg" swapping)
const ALGORITHM = 'HS256';

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is missing. Set it in .env.');
  return secret;
}

// Creates a login token that holds only the user's id
function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, getSecret(), {
    algorithm: ALGORITHM,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

// Returns the token's payload, or throws if it is invalid or expired
function verifyToken(token) {
  return jwt.verify(token, getSecret(), { algorithms: [ALGORITHM] });
}

module.exports = { signToken, verifyToken };
