const Employee   = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Payroll    = require('../models/Payroll');
const Performance= require('../models/Performance');
const Job        = require('../models/Job');
const Candidate  = require('../models/Candidate');
const Leave      = require('../models/Leave');

// GET /api/dashboard/stats  — all KPIs in one request
const getStats = async (req, res) => {
  try {
    const now       = new Date();
    const today     = new Date(now); today.setHours(0,0,0,0);
    const tomorrow  = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    const monthStart= new Date(now.getFullYear(), now.getMonth(), 1);
    const month     = now.getMonth() + 1;
    const year      = now.getFullYear();

    const [
      totalEmp, activeEmp, onLeaveEmp,
      todayAttendance,
      openJobs, totalCandidates, screenedToday,
      payrollThisMonth,
      pendingLeaves,
      recentEmployees,
    ] = await Promise.all([
      Employee.countDocuments(),
      Employee.countDocuments({ status: 'Active' }),
      Employee.countDocuments({ status: 'On Leave' }),
      Attendance.find({ date: { $gte: today, $lt: tomorrow } }),
      Job.countDocuments({ status: 'Active' }),
      Candidate.countDocuments(),
      Candidate.countDocuments({ updatedAt: { $gte: today }, stage: { $ne: 'Applied' } }),
      Payroll.find({ month, year }),
      Leave.countDocuments({ status: { $in: ['Pending', 'Manager Approved'] } }),
      Employee.find({ status: 'Active' }).sort({ createdAt: -1 }).limit(5).select('firstName lastName employeeId department designation status'),
    ]);

    const presentToday = todayAttendance.filter(r => ['Present','Late'].includes(r.status)).length;
    const totalPayroll = payrollThisMonth.reduce((s, r) => s + r.netSalary, 0);
    const processedPayroll = payrollThisMonth.filter(r => r.status !== 'Pending').length;

    // Monthly hire trend (last 6 months)
    const hireTrend = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const e = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const count = await Employee.countDocuments({ createdAt: { $gte: d, $lt: e } });
      hireTrend.push({ month: d.toLocaleString('default',{month:'short'}), hires: count });
    }

    // Dept breakdown
    const deptBreakdown = await Employee.aggregate([
      { $match: { status: { $ne: 'Inactive' } } },
      { $group: { _id: '$department', value: { $sum: 1 } } },
      { $project: { _id: 0, name: '$_id', value: 1 } },
      { $sort: { value: -1 } },
    ]);

    res.json({
      success: true,
      data: {
        employees: { total: totalEmp, active: activeEmp, onLeave: onLeaveEmp },
        attendance: { present: presentToday, total: activeEmp },
        recruitment: { openJobs, totalCandidates, screenedToday },
        payroll: { total: totalPayroll, processed: processedPayroll, pending: payrollThisMonth.length - processedPayroll },
        pendingLeaves,
        hireTrend,
        deptBreakdown,
        recentEmployees,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getStats };
