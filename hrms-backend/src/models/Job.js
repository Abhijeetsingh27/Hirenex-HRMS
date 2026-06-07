const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title:        { type: String, required: true, trim: true },
  slug:         { type: String, unique: true, sparse: true },
  department:   { type: String, required: true },
  description:  { type: String, required: true },
  requirements: [{ type: String }],
  location:     { type: String, default: 'Remote' },
  type:         { type: String, enum: ['Full-time','Part-time','Contract','Internship'], default: 'Full-time' },
  salary:       { min: Number, max: Number },
  status:       { type: String, enum: ['Active','Paused','Closed'], default: 'Active' },
  postedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  applicationCount: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);
