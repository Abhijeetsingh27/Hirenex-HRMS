const mongoose = require('mongoose');

const payrollSchema = new mongoose.Schema({
  employeeId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  month:        { type: Number, required: true, min: 1, max: 12 },
  year:         { type: Number, required: true },
  basicSalary:  { type: Number, required: true },
  allowances:   { type: Number, default: 0 },
  deductions:   { type: Number, default: 0 },
  netSalary:    { type: Number, required: true },
  status:       { type: String, enum: ['Pending','Processed','Paid'], default: 'Pending' },
  processedAt:  { type: Date },
  payslipUrl:   { type: String },
}, { timestamps: true });

payrollSchema.index({ employeeId: 1, month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('Payroll', payrollSchema);
