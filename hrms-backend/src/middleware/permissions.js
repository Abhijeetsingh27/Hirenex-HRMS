const { hasPermission } = require('../utils/permissions');

const requireFeature = (featureKey, minAccess = 'read') => async (req, res, next) => {
  try {
    const allowed = await hasPermission(req.user, featureKey, minAccess);
    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: `You do not have ${minAccess} access to ${featureKey}`,
      });
    }
    next();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/** Active session = refreshToken stored in DB (user logged in, not logged out) */
const requireActiveSession = async (req, res, next) => {
  try {
    const User = require('../models/User');
    const user = await User.findById(req.user._id).select('+refreshToken');
    if (!user?.refreshToken) {
      return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
    }
    next();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { requireFeature, requireActiveSession };
