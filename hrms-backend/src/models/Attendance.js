const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  employeeId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  date:        { type: Date, required: true },
  checkIn:     { type: Date },
  checkOut:    { type: Date },
  status:      { type: String, enum: ['Present','Absent','Late','On Leave','Half Day'], default: 'Absent' },
  hoursWorked: { type: Number, default: 0 },
  notes:       { type: String },
}, { timestamps: true });

attendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
