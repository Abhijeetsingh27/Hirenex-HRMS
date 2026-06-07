const mongoose = require('mongoose');

const permissionSchema = new mongoose.Schema({
  key:    { type: String, required: true },
  access: { type: String, enum: ['read', 'write', 'admin'], default: 'read' },
}, { _id: false });

const roleSchema = new mongoose.Schema({
  roleKey:     { type: String, required: true, unique: true, trim: true },
  name:        { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  permissions: [permissionSchema],
  isSystem:    { type: Boolean, default: false },
  isActive:    { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Role', roleSchema);
