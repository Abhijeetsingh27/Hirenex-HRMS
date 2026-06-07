const Performance = require('../models/Performance');
const Employee    = require('../models/Employee');

// GET /api/performance
const getAll = async (req, res) => {
  try {
    const { period, department } = req.query;
    let filter = {};
    if (period) filter.period = period;

    let query = Performance.find(filter)
      .populate('employeeId', 'firstName lastName employeeId department designation avatar')
      .populate('reviewerId', 'firstName lastName')
      .sort({ createdAt: -1 });

    let records = await query;

    if (department) {
      records = records.filter(r => r.employeeId?.department === department);
    }

    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/performance/stats
const getStats = async (req, res) => {
  try {
    const records = await Performance.find();
    if (!records.length) return res.json({ success: true, data: { avgScore: 0, topPerformers: 0, reviewsPending: 0 } });

    const avgScore     = Math.round(records.reduce((s, r) => s + r.overallScore, 0) / records.length);
    const topPerformers = records.filter(r => r.rating === 'Excellent').length;
    const totalEmp     = await Employee.countDocuments({ status: 'Active' });
    const reviewed     = [...new Set(records.map(r => r.employeeId?.toString()))].length;
    const reviewsPending = totalEmp - reviewed;

    res.json({ success: true, data: { avgScore, topPerformers, reviewsPending: Math.max(0, reviewsPending) } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/performance
const create = async (req, res) => {
  try {
    const { employeeId, reviewerId, period, scores, goals, feedback, kpiStatus } = req.body;

    const vals    = Object.values(scores || {}).filter(v => typeof v === 'number');
    const overall = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
    const rating  = overall >= 90 ? 'Excellent' : overall >= 75 ? 'Good' : overall >= 60 ? 'Average' : 'Poor';

    const record = await Performance.findOneAndUpdate(
      { employeeId, period },
      { employeeId, reviewerId, period, scores, overallScore: overall, rating, goals: goals || [], feedback, kpiStatus },
      { upsert: true, new: true }
    );

    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/performance/:employeeId
const getByEmployee = async (req, res) => {
  try {
    const records = await Performance.find({ employeeId: req.params.employeeId })
      .populate('reviewerId', 'firstName lastName')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/performance/:id
const update = async (req, res) => {
  try {
    const { scores, feedback, kpiStatus, goals, period } = req.body;
    const existing = await Performance.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Review not found' });

    const mergedScores = scores || existing.scores;
    const vals = Object.values(mergedScores).filter(v => typeof v === 'number');
    const overall = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
    const rating  = overall >= 90 ? 'Excellent' : overall >= 75 ? 'Good' : overall >= 60 ? 'Average' : 'Poor';

    const record = await Performance.findByIdAndUpdate(
      req.params.id,
      { scores: mergedScores, overallScore: overall, rating, feedback, kpiStatus, goals, period },
      { new: true }
    );
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/performance/:id
const remove = async (req, res) => {
  try {
    const record = await Performance.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getStats, create, getByEmployee, update, remove };
