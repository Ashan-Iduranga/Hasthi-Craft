// Use after protect(): only users with the admin role may continue.
function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Only shop admins can do this' });
  }
  next();
}

module.exports = { adminOnly };
