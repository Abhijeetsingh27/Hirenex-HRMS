const User = require('../models/User');
const { ensureEmployeeProfile } = require('../utils/ensureEmployeeProfile');

async function unsetRefreshToken(userId) {
  return User.findByIdAndUpdate(userId, { $unset: { refreshToken: 1 } }, { new: true });
}

// GET /api/users
const getAll = async (req, res) => {
  try {
    const { role, search } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName:  { $regex: search, $options: 'i' } },
        { email:     { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(filter).select('+refreshToken').sort({ createdAt: -1 });
    const data = users.map(u => {
      const obj = u.toObject();
      obj.hasActiveSession = !!u.refreshToken;
      delete obj.refreshToken;
      delete obj.password;
      return obj;
    });

    res.json({
      success: true,
      data,
      meta: { activeSessions: data.filter(u => u.hasActiveSession).length, total: data.length },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/users/:id
const getOne = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('+refreshToken');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const obj = user.toObject();
    obj.hasActiveSession = !!user.refreshToken;
    delete obj.refreshToken;
    delete obj.password;
    res.json({ success: true, data: obj });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/users/:id
const update = async (req, res) => {
  try {
    const { firstName, lastName, email, role, roles, department, designation, phone, isActive } = req.body;
    const updateFields = {};
    if (firstName !== undefined) updateFields.firstName = firstName;
    if (lastName !== undefined) updateFields.lastName = lastName;
    if (email !== undefined) updateFields.email = email;
    if (department !== undefined) updateFields.department = department;
    if (designation !== undefined) updateFields.designation = designation;
    if (phone !== undefined) updateFields.phone = phone;
    if (isActive !== undefined) updateFields.isActive = isActive;
    if (role !== undefined) updateFields.role = role;
    if (roles?.length) updateFields.roles = roles;
    else if (role) updateFields.roles = [role];

    const user = await User.findByIdAndUpdate(req.params.id, updateFields, { new: true, runValidators: true }).select('-password -refreshToken');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    await ensureEmployeeProfile(user);

    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/users/:id (deactivate + revoke session)
const remove = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot deactivate your own account' });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    await unsetRefreshToken(user._id);
    res.json({ success: true, message: 'User deactivated and session revoked' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/users/:id/revoke-session — force logout
const revokeSession = async (req, res) => {
  try {
    const user = await unsetRefreshToken(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'Session revoked. User must log in again.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/users/:id/reset-password — admin sets new password (hashed via pre-save)
const resetPassword = async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (!user.isActive) {
      return res.status(400).json({ success: false, message: 'Cannot reset password for inactive user' });
    }

    user.password = password;
    await user.save();
    await unsetRefreshToken(user._id);

    res.json({
      success: true,
      message: 'Password reset successfully. User must log in with the new password.',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/users/reset-all-passwords — reset every active staff user (testing helper)
const resetAllPasswords = async (req, res) => {
  try {
    const { password = 'Hirenex@2024' } = req.body;
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
    }

    const users = await User.find({ isActive: true, role: { $ne: 'applicant' } });
    let count = 0;
    for (const user of users) {
      user.password = password;
      await user.save();
      await unsetRefreshToken(user._id);
      count += 1;
    }

    res.json({
      success: true,
      message: `Reset password for ${count} user(s). All must log in again.`,
      data: { count },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getAll, getOne, update, remove, revokeSession, resetPassword, resetAllPasswords,
};
