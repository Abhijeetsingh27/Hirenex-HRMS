const Role = require('../models/Role');
const User = require('../models/User');
const { SYSTEM_FEATURES } = require('../config/features');
const { clearRoleCache } = require('../utils/permissions');

const getFeatures = async (_req, res) => {
  res.json({ success: true, data: SYSTEM_FEATURES, count: SYSTEM_FEATURES.length });
};

const getAll = async (_req, res) => {
  try {
    const roles = await Role.find().sort({ isSystem: -1, name: 1 });
    res.json({ success: true, data: roles });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const role = await Role.findOne({ roleKey: req.params.roleKey });
    if (!role) return res.status(404).json({ success: false, message: 'Role not found' });
    res.json({ success: true, data: role });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const { roleKey, name, description, permissions } = req.body;
    if (!roleKey || !name) {
      return res.status(400).json({ success: false, message: 'roleKey and name are required' });
    }

    const exists = await Role.findOne({ roleKey });
    if (exists) return res.status(400).json({ success: false, message: 'Role key already exists' });

    const role = await Role.create({ roleKey, name, description, permissions: permissions || [], isSystem: false });
    clearRoleCache();
    res.status(201).json({ success: true, data: role });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const { name, description, permissions, isActive } = req.body;
    const role = await Role.findOne({ roleKey: req.params.roleKey });
    if (!role) return res.status(404).json({ success: false, message: 'Role not found' });

    if (name) role.name = name;
    if (description !== undefined) role.description = description;
    if (permissions) role.permissions = permissions;
    if (isActive !== undefined && !role.isSystem) role.isActive = isActive;

    await role.save();
    clearRoleCache();
    res.json({ success: true, data: role });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const role = await Role.findOne({ roleKey: req.params.roleKey });
    if (!role) return res.status(404).json({ success: false, message: 'Role not found' });
    if (role.isSystem) {
      return res.status(400).json({ success: false, message: 'System roles cannot be deleted' });
    }

    const usersCount = await User.countDocuments({ role: role.roleKey });
    if (usersCount > 0) {
      return res.status(400).json({ success: false, message: `${usersCount} users still assigned to this role` });
    }

    await Role.findByIdAndDelete(role._id);
    clearRoleCache();
    res.json({ success: true, message: 'Role deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getFeatures, getAll, getOne, create, update, remove };
