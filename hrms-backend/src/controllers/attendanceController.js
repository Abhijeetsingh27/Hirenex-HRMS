const Attendance = require('../models/Attendance');
const Employee   = require('../models/Employee');

// GET /api/attendance?date=&employeeId=&month=&year=
const getAll = async (req, res) => {
  try {
    const { date, employeeId, month, year } = req.query;
    const filter = {};

    if (employeeId) filter.employeeId = employeeId;

    if (date) {
      const d = new Date(date);
      const next = new Date(d); next.setDate(next.getDate() + 1);
      filter.date = { $gte: d, $lt: next };
    } else if (month && year) {
      const start = new Date(year, month - 1, 1);
      const end   = new Date(year, month, 1);
      filter.date = { $gte: start, $lt: end };
    } else {
      // Default: today
      const today = new Date(); today.setHours(0,0,0,0);
      const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
      filter.date = { $gte: today, $lt: tomorrow };
    }

    const records = await Attendance.find(filter)
      .populate('employeeId', 'firstName lastName employeeId department designation avatar')
      .sort({ date: -1 });

    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/attendance/stats?date=
const getStats = async (req, res) => {
  try {
    const dateStr = req.query.date || new Date().toISOString().split('T')[0];
    const date    = new Date(dateStr); date.setHours(0,0,0,0);
    const next    = new Date(date); next.setDate(next.getDate() + 1);

    const totalEmployees = await Employee.countDocuments({ status: { $ne: 'Inactive' } });
    const records = await Attendance.find({ date: { $gte: date, $lt: next } });

    const present  = records.filter(r => r.status === 'Present').length;
    const late     = records.filter(r => r.status === 'Late').length;
    const onLeave  = records.filter(r => r.status === 'On Leave').length;
    const absent   = totalEmployees - present - late - onLeave;

    res.json({ success: true, data: { totalEmployees, present, late, onLeave, absent: Math.max(0, absent) } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/attendance/checkin
const checkIn = async (req, res) => {
  try {
    const { employeeId } = req.body;
    const now   = new Date();
    const today = new Date(now); today.setHours(0,0,0,0);

    const nineAM = new Date(today); nineAM.setHours(9,0,0,0);
    const status = now > nineAM ? 'Late' : 'Present';

    const existing = await Attendance.findOne({ employeeId, date: { $gte: today } });
    if (existing && existing.checkIn) return res.status(400).json({ success: false, message: 'Already checked in today' });

    const record = existing
      ? await Attendance.findByIdAndUpdate(existing._id, { checkIn: now, status }, { new: true })
      : await Attendance.create({ employeeId, date: today, checkIn: now, status });

    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/attendance/checkout
const checkOut = async (req, res) => {
  try {
    const { employeeId } = req.body;
    const now   = new Date();
    const today = new Date(now); today.setHours(0,0,0,0);

    const record = await Attendance.findOne({ employeeId, date: { $gte: today } });
    if (!record || !record.checkIn) return res.status(400).json({ success: false, message: 'No check-in found for today' });

    const hours = ((now - record.checkIn) / (1000 * 60 * 60)).toFixed(2);
    const updated = await Attendance.findByIdAndUpdate(record._id, { checkOut: now, hoursWorked: Number(hours) }, { new: true });

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/attendance/bulk  (mark multiple as absent/present)
const bulkMark = async (req, res) => {
  try {
    const { date, status } = req.body;
    const d    = new Date(date); d.setHours(0,0,0,0);
    const next = new Date(d); next.setDate(next.getDate() + 1);

    const employees = await Employee.find({ status: 'Active' });
    const ops = employees.map(emp => ({
      updateOne: {
        filter: { employeeId: emp._id, date: { $gte: d, $lt: next } },
        update: { $setOnInsert: { employeeId: emp._id, date: d, status: status || 'Absent' } },
        upsert: true,
      },
    }));
    await Attendance.bulkWrite(ops);
    res.json({ success: true, message: `Marked ${employees.length} employees as ${status || 'Absent'}` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/attendance/:id
const update = async (req, res) => {
  try {
    const record = await Attendance.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!record) return res.status(404).json({ success: false, message: 'Attendance record not found' });
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/attendance/:id
const remove = async (req, res) => {
  try {
    const record = await Attendance.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Attendance record not found' });
    res.json({ success: true, message: 'Attendance record deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getStats, checkIn, checkOut, bulkMark, update, remove };
