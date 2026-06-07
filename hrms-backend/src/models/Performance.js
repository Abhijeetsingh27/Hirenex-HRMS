const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
  title:    { type: String, required: true },
  target:   { type: String },
  achieved: { type: String },
  progress: { type: Number, default: 0, min: 0, max: 100 },
  dueDate:  { type: Date },
  status:   { type: String, enum: ['Not Started','In Progress','Almost Done','Completed'], default: 'Not Started' },
}, { _id: true });

const performanceSchema = new mongoose.Schema({
  employeeId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  reviewerId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  period:       { type: String, required: true },
  scores: {
    productivity: { type: Number, default: 0, min: 0, max: 100 },
    quality:      { type: Number, default: 0, min: 0, max: 100 },
    teamwork:     { type: Number, default: 0, min: 0, max: 100 },
    innovation:   { type: Number, default: 0, min: 0, max: 100 },
    attendance:   { type: Number, default: 0, min: 0, max: 100 },
  },
  overallScore: { type: Number, default: 0 },
  rating:       { type: String, enum: ['Excellent','Good','Average','Poor'] },
  goals:        [goalSchema],
  feedback:     { type: String },
  kpiStatus:    { type: String, enum: ['Exceeded','Met','Partial','Not Met'] },
}, { timestamps: true });

module.exports = mongoose.model('Performance', performanceSchema);
