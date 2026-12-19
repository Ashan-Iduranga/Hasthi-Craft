const User = require('../models/User');
const { verifyToken } = require('../utils/token');

// Protects a route: the request must carry "Authorization: Bearer <token>".
// On success the logged-in user is available as req.user.
async function protect(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Please log in to continue' });
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch (error) {
    const expired = error.name === 'TokenExpiredError';
    return res.status(401).json({
      message: expired ? 'Your session has expired. Please log in again.' : 'Please log in to continue',
    });
  }

  try {
    // The user may have been deleted after the token was issued
    const user = await User.findById(payload.sub);
    if (!user) {
      return res.status(401).json({ message: 'Please log in to continue' });
    }
    // A password change raises tokenVersion, which logs out every older session.
    // Tokens made before this feature have no "v": they count as version 0.
    if ((payload.v ?? 0) !== (user.tokenVersion ?? 0)) {
      return res.status(401).json({ message: 'Your password was changed. Please log in again.' });
    }
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { protect };
