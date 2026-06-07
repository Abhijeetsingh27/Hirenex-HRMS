const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
  jobId:       { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  name:        { type: String, required: true, trim: true },
  email:       { type: String, required: true, lowercase: true },
  phone:       { type: String },
  resumeUrl:   { type: String },
  resumeText:  { type: String },
  stage: {
    type: String,
    enum: ['Applied','AI Screened','Shortlisted','Interviewed','Offer Sent','Hired','Rejected'],
    default: 'Applied',
  },
  aiScore:      { type: Number, default: 0, min: 0, max: 100 },
  aiSummary:    { type: String },
  skillsFound:  [{ type: String }],
  skillGaps:    [{ type: String }],
  atsScore:     { type: Number, default: 0 },
  matchScore:   { type: Number, default: 0 },
  experienceYears: { type: Number, default: 0 },
  screeningProvider: { type: String, enum: ['openai', 'gemini', 'local', 'none'], default: 'none' },
  aiAnalysis: {
    strengths:       [{ type: String }],
    concerns:        [{ type: String }],
    recommendation:  { type: String },
    experienceLevel: { type: String },
    cultureFit:      { type: String },
    matchScore:      { type: Number },
  },
  resumeFileName: { type: String },
  applicationRef: { type: String, unique: true, sparse: true },
  /** Linked registered applicant account (careers signup) */
  applicantUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  appliedVia: { type: String, enum: ['internal', 'careers'], default: 'internal' },
  /** Rank within job after AI screening (1 = best match) */
  screeningRank: { type: Number, default: null },
  /** When true, candidate can see AI scores on public Track Application page */
  resultsReleased: { type: Boolean, default: false },
  resultsReleasedAt: { type: Date },
  interviewNotes: { type: String },
  interviewQuestions: [{ type: String }],
  hiringRecommendation: { type: String },
  screenedAt:    { type: Date },
  appliedAt:   { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Candidate', candidateSchema);
