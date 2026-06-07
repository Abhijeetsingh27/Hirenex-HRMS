const Leave    = require('../models/Leave');

const Employee = require('../models/Employee');

const { userHasRole, getUserRoleKeys } = require('../utils/permissions');



async function reviewerEmployee(userId) {

  return Employee.findOne({ userId });

}



// GET /api/leaves

const getAll = async (req, res) => {

  try {

    const { employeeId, status } = req.query;

    const filter = {};

    if (employeeId) filter.employeeId = employeeId;

    if (status) filter.status = status;



    const roles = getUserRoleKeys(req.user);

    const isEmployeeOnly = roles.length === 1 && roles[0] === 'employee';

    if (isEmployeeOnly) {

      const emp = await Employee.findOne({ userId: req.user._id });

      if (!emp) return res.json({ success: true, data: [] });

      filter.employeeId = emp._id;

    }



    const leaves = await Leave.find(filter)

      .populate('employeeId', 'firstName lastName employeeId department avatar designation managerId')

      .populate('approvedBy', 'firstName lastName')

      .populate('managerApprovedBy', 'firstName lastName')

      .populate('hrApprovedBy', 'firstName lastName')

      .sort({ appliedAt: -1 });



    res.json({ success: true, data: leaves });

  } catch (err) {

    res.status(500).json({ success: false, message: err.message });

  }

};



// GET /api/leaves/me — current user's employee profile + leaves

const getMine = async (req, res) => {

  try {

    const emp = await Employee.findOne({ userId: req.user._id });

    if (!emp) {

      return res.status(404).json({ success: false, message: 'No employee profile linked to your login. HR must add you via Employees page first.' });

    }

    const leaves = await Leave.find({ employeeId: emp._id }).sort({ appliedAt: -1 });

    res.json({ success: true, data: { employee: emp, leaves } });

  } catch (err) {

    res.status(500).json({ success: false, message: err.message });

  }

};



// POST /api/leaves — self-service apply (own employee record only)

const apply = async (req, res) => {

  try {

    const { type, startDate, endDate, reason } = req.body;

    const emp = await Employee.findOne({ userId: req.user._id });

    if (!emp) {

      return res.status(400).json({

        success: false,

        message: 'No employee profile linked to your account. Ask HR to add you under Employees (not just Users).',

      });

    }



    const start = new Date(startDate);

    const end   = new Date(endDate);

    if (end < start) {

      return res.status(400).json({ success: false, message: 'End date must be on or after start date' });

    }

    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;



    const leave = await Leave.create({

      employeeId: emp._id,

      type,

      startDate: start,

      endDate: end,

      days,

      reason,

      status: 'Pending',

    });



    const populated = await Leave.findById(leave._id)

      .populate('employeeId', 'firstName lastName employeeId department');



    res.status(201).json({

      success: true,

      message: 'Leave submitted — pending manager approval',

      data: populated,

    });

  } catch (err) {

    res.status(500).json({ success: false, message: err.message });

  }

};



// PUT /api/leaves/:id/manager-approve

const managerApprove = async (req, res) => {

  try {

    const leave = await Leave.findById(req.params.id);

    if (!leave) return res.status(404).json({ success: false, message: 'Leave not found' });

    if (leave.status !== 'Pending') {

      return res.status(400).json({ success: false, message: 'Only pending requests can be manager-approved' });

    }



    const reviewer = await reviewerEmployee(req.user._id);

    const updated = await Leave.findByIdAndUpdate(

      req.params.id,

      {

        status: 'Manager Approved',

        managerApprovedBy: reviewer?._id || null,

        managerApprovedAt: new Date(),

      },

      { new: true }

    ).populate('employeeId', 'firstName lastName department');



    res.json({

      success: true,

      message: 'Manager approved — forwarded to HR for final processing',

      data: updated,

    });

  } catch (err) {

    res.status(500).json({ success: false, message: err.message });

  }

};



// PUT /api/leaves/:id/hr-approve — HR final approval

const hrApprove = async (req, res) => {

  try {

    const leave = await Leave.findById(req.params.id);

    if (!leave) return res.status(404).json({ success: false, message: 'Leave not found' });

    if (leave.status !== 'Manager Approved') {

      return res.status(400).json({ success: false, message: 'Leave must be manager-approved before HR can finalize' });

    }



    const reviewer = await reviewerEmployee(req.user._id);

    const updated = await Leave.findByIdAndUpdate(

      req.params.id,

      {

        status: 'Approved',

        approvedBy: reviewer?._id || null,

        hrApprovedBy: reviewer?._id || null,

        hrApprovedAt: new Date(),

      },

      { new: true }

    ).populate('employeeId', 'firstName lastName department');



    await Employee.findByIdAndUpdate(leave.employeeId, { status: 'On Leave' });



    res.json({

      success: true,

      message: 'HR approved — employee status set to On Leave',

      data: updated,

    });

  } catch (err) {

    res.status(500).json({ success: false, message: err.message });

  }

};



// Legacy single-step approve (maps to manager approve)

const approve = managerApprove;



// PUT /api/leaves/:id/reject

const reject = async (req, res) => {

  try {

    const leave = await Leave.findById(req.params.id);

    if (!leave) return res.status(404).json({ success: false, message: 'Leave not found' });

    if (!['Pending', 'Manager Approved'].includes(leave.status)) {

      return res.status(400).json({ success: false, message: 'This leave can no longer be rejected' });

    }



    const reviewer = await reviewerEmployee(req.user._id);

    const updated = await Leave.findByIdAndUpdate(

      req.params.id,

      { status: 'Rejected', approvedBy: reviewer?._id || null },

      { new: true }

    );



    res.json({ success: true, message: 'Leave rejected', data: updated });

  } catch (err) {

    res.status(500).json({ success: false, message: err.message });

  }

};



const update = async (req, res) => {

  try {

    const leave = await Leave.findById(req.params.id);

    if (!leave) return res.status(404).json({ success: false, message: 'Leave not found' });

    if (leave.status !== 'Pending') {

      return res.status(400).json({ success: false, message: 'Only pending leaves can be edited' });

    }



    const emp = await Employee.findOne({ userId: req.user._id });

    if (!emp || String(leave.employeeId) !== String(emp._id)) {

      return res.status(403).json({ success: false, message: 'You can only edit your own pending leave requests' });

    }



    const { type, startDate, endDate, reason } = req.body;

    const start = new Date(startDate || leave.startDate);

    const end   = new Date(endDate || leave.endDate);

    const days  = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    const updated = await Leave.findByIdAndUpdate(

      req.params.id,

      { type: type || leave.type, startDate: start, endDate: end, days, reason: reason || leave.reason },

      { new: true }

    );

    res.json({ success: true, data: updated });

  } catch (err) {

    res.status(500).json({ success: false, message: err.message });

  }

};



const remove = async (req, res) => {

  try {

    const leave = await Leave.findById(req.params.id);

    if (!leave) return res.status(404).json({ success: false, message: 'Leave not found' });

    if (leave.status !== 'Pending') {

      return res.status(400).json({ success: false, message: 'Only pending requests can be cancelled' });

    }

    const emp = await Employee.findOne({ userId: req.user._id });

    const isOwner = emp && String(leave.employeeId) === String(emp._id);

    const isManager = userHasRole(req.user, 'senior_manager', 'management_admin', 'hr_recruiter');

    if (!isOwner && !isManager) {

      return res.status(403).json({ success: false, message: 'Not authorized' });

    }

    await Leave.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Leave request cancelled' });

  } catch (err) {

    res.status(500).json({ success: false, message: err.message });

  }

};



module.exports = {

  getAll, getMine, apply, managerApprove, hrApprove, approve, reject, update, remove,

};


