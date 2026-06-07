const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true },
  jobId:       { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  scheduledAt: { type: Date, required: true },
  durationMinutes: { type: Number, default: 45 },
  mode: {
    type: String,
    enum: ['Video', 'In-person', 'Phone', 'AI'],
    default: 'Video',
  },
  locationOrLink: { type: String },
  interviewerName: { type: String },
  interviewerEmail: { type: String },
  status: {
    type: String,
    enum: ['Scheduled', 'Completed', 'Cancelled', 'No-show'],
    default: 'Scheduled',
  },
  notes: { type: String },
  questions: [{ type: String }],
  /** Q&A captured during AI or live interview */
  responses: [{
    question: String,
    answer: String,
  }],
  aiFeedback: { type: String },
  aiScore: { type: Number, min: 0, max: 100 },
  aiRecommendation: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Interview', interviewSchema);
