const Employee = require('../models/Employee');
const User     = require('../models/User');
const { generateNextEmployeeId } = require('../utils/generateEmployeeId');

// GET /api/employees
const getAll = async (req, res) => {
  try {
    const { dept, status, search, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (dept)   filter.department = dept;
    if (status) filter.status = status;
    if (search) filter.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName:  { $regex: search, $options: 'i' } },
      { email:     { $regex: search, $options: 'i' } },
      { employeeId:{ $regex: search, $options: 'i' } },
    ];

    const skip  = (page - 1) * limit;
    const total = await Employee.countDocuments(filter);
    const employees = await Employee.find(filter)
      .populate('managerId', 'firstName lastName employeeId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({ success: true, data: employees, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/employees/stats
const getStats = async (req, res) => {
  try {
    const total    = await Employee.countDocuments();
    const active   = await Employee.countDocuments({ status: 'Active' });
    const onLeave  = await Employee.countDocuments({ status: 'On Leave' });
    const inactive = await Employee.countDocuments({ status: 'Inactive' });

    const thisMonth = new Date();
    thisMonth.setDate(1); thisMonth.setHours(0,0,0,0);
    const newThisMonth = await Employee.countDocuments({ createdAt: { $gte: thisMonth } });

    const deptBreakdown = await Employee.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort:  { count: -1 } },
    ]);

    res.json({ success: true, data: { total, active, onLeave, inactive, newThisMonth, deptBreakdown } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/employees/:id
const getOne = async (req, res) => {
  try {
    const emp = await Employee.findById(req.params.id).populate('managerId', 'firstName lastName employeeId designation');
    if (!emp) return res.status(404).json({ success: false, message: 'Employee not found' });
    res.json({ success: true, data: emp });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/employees
const create = async (req, res) => {
  try {
    const { firstName, lastName, email, phone, department, designation, role, salary, joinDate, managerId, password } = req.body;

    if (!password || password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password is required (min 8 characters)' });
    }

    const exists = await Employee.findOne({ email });
    if (exists) return res.status(400).json({ success: false, message: 'Email already exists' });

    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ success: false, message: 'Email already registered' });

    const employeeId = await generateNextEmployeeId();

    const user = await User.create({
      firstName, lastName, email, password,
      role: role || 'employee',
      roles: [role || 'employee'],
      employeeId, department, designation, phone,
    });

    const emp = await Employee.create({
      userId: user._id, employeeId, firstName, lastName, email,
      phone, department, designation, role: role || 'employee',
      salary: salary || 0,
      joinDate: joinDate || new Date(),
      managerId: managerId || null,
    });

    res.status(201).json({ success: true, data: emp });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/employees/:id
const update = async (req, res) => {
  try {
    const { firstName, lastName, email, phone, department, designation, role, salary, joinDate, managerId, status } = req.body;
    const emp = await Employee.findById(req.params.id);
    if (!emp) return res.status(404).json({ success: false, message: 'Employee not found' });

    const updated = await Employee.findByIdAndUpdate(
      req.params.id,
      { firstName, lastName, email, phone, department, designation, role, salary, joinDate, managerId, status },
      { new: true, runValidators: true }
    );

    if (emp.userId) {
      await User.findByIdAndUpdate(emp.userId, {
        ...(firstName && { firstName }),
        ...(lastName && { lastName }),
        ...(email && { email }),
        ...(department && { department }),
        ...(designation && { designation }),
        ...(role && { role }),
        ...(phone !== undefined && { phone }),
        ...(status === 'Inactive' && { isActive: false }),
        ...(status === 'Active' && { isActive: true }),
      });
    }

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/employees/:id  (soft delete)
const remove = async (req, res) => {
  try {
    const emp = await Employee.findByIdAndUpdate(req.params.id, { status: 'Inactive' }, { new: true });
    if (!emp) return res.status(404).json({ success: false, message: 'Employee not found' });
    if (emp.userId) await User.findByIdAndUpdate(emp.userId, { isActive: false });
    res.json({ success: true, message: 'Employee deactivated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getStats, getOne, create, update, remove };
