const Payroll  = require('../models/Payroll');
const Employee = require('../models/Employee');

// GET /api/payroll?month=&year=
const getAll = async (req, res) => {
  try {
    const { month, year } = req.query;
    const now = new Date();
    const filter = {
      month: month ? Number(month) : now.getMonth() + 1,
      year:  year  ? Number(year)  : now.getFullYear(),
    };
    const records = await Payroll.find(filter)
      .populate('employeeId', 'firstName lastName employeeId department designation')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/payroll/stats
const getStats = async (req, res) => {
  try {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year  = now.getFullYear();

    const records = await Payroll.find({ month, year });
    const total     = records.reduce((s, r) => s + r.netSalary, 0);
    const processed = records.filter(r => r.status !== 'Pending').length;
    const pending   = records.filter(r => r.status === 'Pending').length;

    res.json({ success: true, data: { total, processed, pending, month, year } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/payroll/process  — generate payroll for all active employees for a month
const processPayroll = async (req, res) => {
  try {
    const { month, year } = req.body;
    const employees = await Employee.find({ status: 'Active' });

    const results = [];
    for (const emp of employees) {
      const basicSalary = emp.salary || 0;
      const allowances  = Math.round(basicSalary * 0.20); // 20% HRA + TA
      const deductions  = Math.round(basicSalary * 0.12); // 12% PF + tax
      const netSalary   = basicSalary + allowances - deductions;

      const record = await Payroll.findOneAndUpdate(
        { employeeId: emp._id, month, year },
        { basicSalary, allowances, deductions, netSalary, status: 'Processed', processedAt: new Date() },
        { upsert: true, new: true }
      );
      results.push(record);
    }
    res.json({ success: true, message: `Processed payroll for ${results.length} employees`, data: results });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/payroll/:id/pay
const markPaid = async (req, res) => {
  try {
    const record = await Payroll.findByIdAndUpdate(req.params.id, { status: 'Paid' }, { new: true });
    if (!record) return res.status(404).json({ success: false, message: 'Payroll record not found' });
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/payroll/:id
const update = async (req, res) => {
  try {
    const record = await Payroll.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!record) return res.status(404).json({ success: false, message: 'Payroll record not found' });
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/payroll/:id
const remove = async (req, res) => {
  try {
    const record = await Payroll.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Payroll record not found' });
    res.json({ success: true, message: 'Payroll record deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getStats, processPayroll, markPaid, update, remove };
