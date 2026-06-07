const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Payroll = require('../models/Payroll');
const Performance = require('../models/Performance');
const Candidate = require('../models/Candidate');
const Job = require('../models/Job');
const Leave = require('../models/Leave');
const { LOCATIONS } = require('../config/company');

function csvEscape(val) {
  const s = val == null ? '' : String(val);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function toCsv(headers, rows) {
  const lines = [headers.map(csvEscape).join(',')];
  for (const row of rows) {
    lines.push(headers.map(h => csvEscape(row[h])).join(','));
  }
  return lines.join('\n');
}

function sendCsv(res, filename, headers, rows) {
  const csv = toCsv(headers, rows);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send('\uFEFF' + csv);
}

const headcount = async (_req, res) => {
  try {
    const employees = await Employee.find({ status: { $ne: 'Inactive' } }).sort({ department: 1, designation: 1 });
    const rows = employees.map(e => ({
      employeeId: e.employeeId,
      name: `${e.firstName} ${e.lastName}`,
      email: e.email,
      department: e.department,
      designation: e.designation,
      role: e.role,
      location: e.address?.city || 'Bangalore',
      status: e.status,
      joinDate: e.joinDate ? new Date(e.joinDate).toISOString().split('T')[0] : '',
    }));
    sendCsv(res, 'headcount-report.csv', ['employeeId', 'name', 'email', 'department', 'designation', 'role', 'location', 'status', 'joinDate'], rows);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const payroll = async (_req, res) => {
  try {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    const records = await Payroll.find({ month, year }).populate('employeeId', 'firstName lastName employeeId department');
    const rows = records.map(r => {
      const emp = r.employeeId;
      const tax = Math.round((r.grossSalary || 0) * 0.1);
      return {
        employeeId: emp?.employeeId || '',
        name: emp ? `${emp.firstName} ${emp.lastName}` : '',
        department: emp?.department || '',
        grossSalary: r.grossSalary || 0,
        taxDeduction: tax,
        netSalary: r.netSalary || 0,
        status: r.status,
        month: `${year}-${String(month).padStart(2, '0')}`,
      };
    });
    sendCsv(res, 'payroll-summary.csv', ['employeeId', 'name', 'department', 'grossSalary', 'taxDeduction', 'netSalary', 'status', 'month'], rows);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const attendance = async (_req, res) => {
  try {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const records = await Attendance.find({ date: { $gte: monthStart } })
      .populate('employeeId', 'firstName lastName employeeId department')
      .sort({ date: -1 });
    const rows = records.map(r => ({
      date: new Date(r.date).toISOString().split('T')[0],
      employeeId: r.employeeId?.employeeId || '',
      name: r.employeeId ? `${r.employeeId.firstName} ${r.employeeId.lastName}` : '',
      department: r.employeeId?.department || '',
      checkIn: r.checkIn || '',
      checkOut: r.checkOut || '',
      status: r.status,
      hours: r.hoursWorked || 0,
    }));
    sendCsv(res, 'attendance-report.csv', ['date', 'employeeId', 'name', 'department', 'checkIn', 'checkOut', 'status', 'hours'], rows);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const performance = async (_req, res) => {
  try {
    const records = await Performance.find()
      .populate('employeeId', 'firstName lastName employeeId department designation')
      .sort({ createdAt: -1 });
    const rows = records.map(r => ({
      employeeId: r.employeeId?.employeeId || '',
      name: r.employeeId ? `${r.employeeId.firstName} ${r.employeeId.lastName}` : '',
      department: r.employeeId?.department || '',
      period: r.period || '',
      rating: r.rating || '',
      kpiScore: r.overallScore || 0,
      reviewSummary: r.feedback || '',
      status: r.kpiStatus || 'Completed',
    }));
    sendCsv(res, 'performance-report.csv', ['employeeId', 'name', 'department', 'period', 'rating', 'kpiScore', 'reviewSummary', 'status'], rows);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const attrition = async (_req, res) => {
  try {
    const inactive = await Employee.find({ status: 'Inactive' }).sort({ updatedAt: -1 });
    const active = await Employee.countDocuments({ status: { $ne: 'Inactive' } });
    const rows = inactive.map(e => ({
      employeeId: e.employeeId,
      name: `${e.firstName} ${e.lastName}`,
      department: e.department,
      designation: e.designation,
      joinDate: e.joinDate ? new Date(e.joinDate).toISOString().split('T')[0] : '',
      exitDate: e.updatedAt ? new Date(e.updatedAt).toISOString().split('T')[0] : '',
      tenureDays: e.joinDate ? Math.floor((Date.now() - new Date(e.joinDate)) / 86400000) : 0,
    }));
    if (!rows.length) {
      rows.push({
        employeeId: '—', name: 'No exits recorded', department: '—', designation: '—',
        joinDate: '—', exitDate: '—', tenureDays: 0,
      });
    }
    res.setHeader('X-Active-Headcount', String(active));
    sendCsv(res, 'attrition-report.csv', ['employeeId', 'name', 'department', 'designation', 'joinDate', 'exitDate', 'tenureDays'], rows);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const recruitment = async (_req, res) => {
  try {
    const [candidates, jobs] = await Promise.all([
      Candidate.find().populate('jobId', 'title department').sort({ appliedAt: -1 }),
      Job.find(),
    ]);
    const stageCounts = {};
    for (const c of candidates) {
      stageCounts[c.stage] = (stageCounts[c.stage] || 0) + 1;
    }
    const rows = candidates.map(c => ({
      name: c.name,
      email: c.email,
      job: c.jobId?.title || '',
      department: c.jobId?.department || '',
      stage: c.stage,
      aiScore: c.aiScore || 0,
      matchScore: c.matchScore || 0,
      screeningRank: c.screeningRank || '',
      appliedAt: c.appliedAt ? new Date(c.appliedAt).toISOString().split('T')[0] : '',
      daysInPipeline: c.appliedAt ? Math.floor((Date.now() - new Date(c.appliedAt)) / 86400000) : 0,
    }));
    rows.unshift({
      name: 'FUNNEL SUMMARY', email: '', job: `${jobs.length} open jobs`,
      department: Object.entries(stageCounts).map(([s, n]) => `${s}:${n}`).join(' | '),
      stage: '', aiScore: '', matchScore: '', screeningRank: '', appliedAt: '', daysInPipeline: '',
    });
    sendCsv(res, 'recruitment-analytics.csv', ['name', 'email', 'job', 'department', 'stage', 'aiScore', 'matchScore', 'screeningRank', 'appliedAt', 'daysInPipeline'], rows);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getSummary = async (_req, res) => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const [totalEmp, inactive, openJobs, candidates, pendingLeaves, hiresThisMonth] = await Promise.all([
      Employee.countDocuments({ status: { $ne: 'Inactive' } }),
      Employee.countDocuments({ status: 'Inactive' }),
      Job.countDocuments({ status: 'Active' }),
      Candidate.countDocuments(),
      Leave.countDocuments({ status: { $in: ['Pending', 'Manager Approved'] } }),
      Employee.countDocuments({ createdAt: { $gte: monthStart } }),
    ]);
    const hireTrend = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const e = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const count = await Employee.countDocuments({ createdAt: { $gte: d, $lt: e } });
      hireTrend.push({ month: d.toLocaleString('default', { month: 'short' }), hires: count, exits: 0 });
    }
    res.json({
      success: true,
      data: { totalEmp, inactive, openJobs, candidates, pendingLeaves, hiresThisMonth, hireTrend, locations: LOCATIONS },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { headcount, payroll, attendance, performance, attrition, recruitment, getSummary };
