/**
 * Middleware to restrict access strictly to users with the 'admin' role.
 * Must be placed after the `protect` middleware.
 */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({
    message: 'Access denied. Administrator privileges are required.',
  });
};

module.exports = { adminOnly };
