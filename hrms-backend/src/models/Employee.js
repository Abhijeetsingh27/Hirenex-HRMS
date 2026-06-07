const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, sparse: true },
  employeeId:  { type: String, required: true, unique: true },
  firstName:   { type: String, required: true, trim: true },
  lastName:    { type: String, required: true, trim: true },
  email:       { type: String, required: true, unique: true, lowercase: true },
  phone:       { type: String },
  department:  { type: String, required: true },
  designation: { type: String, required: true },
  role:        { type: String, enum: ['management_admin','senior_manager','hr_recruiter','employee'], default: 'employee' },
  managerId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  salary:      { type: Number, default: 0 },
  joinDate:    { type: Date, default: Date.now },
  status:      { type: String, enum: ['Active','On Leave','Inactive'], default: 'Active' },
  avatar:      { type: String },
  address:     { city: String, state: String, pincode: String },
}, { timestamps: true, toJSON: { virtuals: true } });

employeeSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

module.exports = mongoose.model('Employee', employeeSchema);
