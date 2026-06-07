const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify access token
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Not authorized, no token' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select('+refreshToken');
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'User not found or inactive' });
    }

    if (!user.refreshToken) {
      return res.status(401).json({ success: false, message: 'Session expired or revoked. Please log in again.' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Token invalid or expired' });
  }
};

// Role-based access control (checks all assigned roles on the user)
const authorize = (...roles) => {
  return (req, res, next) => {
    const { userHasRole } = require('../utils/permissions');
    if (!userHasRole(req.user, ...roles)) {
      return res.status(403).json({
        success: false,
        message: `Your role(s) are not authorized to access this route`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
