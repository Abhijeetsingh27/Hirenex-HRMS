const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  type:       { type: String, enum: ['Annual','Sick','Casual','Maternity','Paternity','Other'], required: true },
  startDate:  { type: Date, required: true },
  endDate:    { type: Date, required: true },
  days:       { type: Number, required: true },
  reason:     { type: String, required: true },
  status:     { type: String, enum: ['Pending','Manager Approved','Approved','Rejected'], default: 'Pending' },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  managerApprovedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  hrApprovedBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  managerApprovedAt: { type: Date },
  hrApprovedAt:      { type: Date },
  appliedAt:  { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Leave', leaveSchema);
