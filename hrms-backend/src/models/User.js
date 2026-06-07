const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName:  { type: String, required: true, trim: true },
    email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:  { type: String, required: true, minlength: 8, select: false },
    role: {
      type: String,
      enum: ['management_admin', 'senior_manager', 'hr_recruiter', 'employee', 'applicant'],
      default: 'employee',
    },
    roles: {
      type: [String],
      enum: ['management_admin', 'senior_manager', 'hr_recruiter', 'employee', 'applicant'],
      default: undefined,
    },
    department:  { type: String, trim: true },
    designation: { type: String, trim: true },
    employeeId:  { type: String, unique: true, sparse: true },
    phone:       { type: String },
    avatar:      { type: String },
    isActive:    { type: Boolean, default: true },
    lastLogin:   { type: Date },
    refreshToken: { type: String, select: false },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function () {
  if (!this.roles?.length) {
    this.roles = [this.role];
  } else if (this.role && !this.roles.includes(this.role)) {
    this.roles.push(this.role);
  }
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Full name virtual
userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

module.exports = mongoose.model('User', userSchema);
