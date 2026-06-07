const Job       = require('../models/Job');
const Candidate = require('../models/Candidate');
const { uniqueJobSlug } = require('../utils/slugify');

// GET /api/jobs
const getAll = async (req, res) => {
  try {
    const { status, department } = req.query;
    const filter = {};
    if (status)     filter.status = status;
    if (department) filter.department = department;

    const jobs = await Job.find(filter)
      .populate('postedBy', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/jobs
const create = async (req, res) => {
  try {
    const slug = await uniqueJobSlug(Job, req.body.title);
    const job = await Job.create({ ...req.body, slug, postedBy: req.user._id });
    res.status(201).json({ success: true, data: job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/jobs/:id
const update = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.title) {
      updates.slug = await uniqueJobSlug(Job, updates.title, req.params.id);
    }
    const job = await Job.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    res.json({ success: true, data: job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/jobs/stats
const getStats = async (req, res) => {
  try {
    const active     = await Job.countDocuments({ status: 'Active' });
    const total      = await Job.countDocuments();
    const candidates = await Candidate.countDocuments();
    const screened   = await Candidate.countDocuments({ stage: { $ne: 'Applied' } });
    const hired      = await Candidate.countDocuments({ stage: 'Hired' });

    res.json({ success: true, data: { active, total, candidates, screened, hired } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/jobs/:id
const getOne = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('postedBy', 'firstName lastName');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    res.json({ success: true, data: job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/jobs/:id
const remove = async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    res.json({ success: true, message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getOne, create, update, remove, getStats };
