const Employee = require('../models/Employee');
const { STAFF_ROLES } = require('../config/features');
const { generateNextEmployeeId } = require('./generateEmployeeId');
const { ROLE_DEFAULTS } = require('../config/company');

function getRoleKeys(user) {
  if (!user) return [];
  return user.roles?.length ? user.roles : (user.role ? [user.role] : []);
}

/** Staff = everyone except applicant-only accounts */
function isStaffUser(user) {
  const roles = getRoleKeys(user);
  if (!roles.length) return false;
  if (roles.length === 1 && roles[0] === 'applicant') return false;
  return roles.some(r => STAFF_ROLES.includes(r));
}

/**
 * Ensure a linked Employee record exists for staff users (admin, manager, HR, employee).
 * Applicants are never auto-created as employees.
 */
async function ensureEmployeeProfile(user) {
  if (!user?._id || !isStaffUser(user)) return null;

  const primaryRole = user.role || getRoleKeys(user)[0] || 'employee';
  const defaults = ROLE_DEFAULTS[primaryRole] || ROLE_DEFAULTS.employee;

  let emp = await Employee.findOne({ userId: user._id });
  if (!emp) {
    emp = await Employee.findOne({ email: user.email });
    if (emp && !emp.userId) {
      emp.userId = user._id;
      await emp.save();
    }
  }

  const employeeId = user.employeeId || emp?.employeeId || await generateNextEmployeeId();
  if (!user.employeeId) {
    user.employeeId = employeeId;
    await user.save({ validateBeforeSave: false });
  }

  const payload = {
    userId: user._id,
    employeeId,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    department: user.department || defaults.department,
    designation: user.designation || defaults.designation,
    role: primaryRole,
    status: user.isActive === false ? 'Inactive' : 'Active',
  };

  if (emp) {
    Object.assign(emp, payload);
    await emp.save();
    return emp;
  }

  emp = await Employee.create({
    ...payload,
    salary: primaryRole === 'employee' ? 850000 : 1200000,
    joinDate: new Date(),
    address: { city: 'Bangalore', state: 'Karnataka' },
  });

  return emp;
}

/** Backfill all staff users missing employee profiles */
async function syncAllStaffEmployeeProfiles() {
  const User = require('../models/User');
  const users = await User.find({ isActive: { $ne: false }, role: { $ne: 'applicant' } });
  let created = 0;
  for (const user of users) {
    if (!isStaffUser(user)) continue;
    const before = await Employee.findOne({ userId: user._id });
    await ensureEmployeeProfile(user);
    const after = await Employee.findOne({ userId: user._id });
    if (!before && after) created += 1;
  }
  return { total: users.length, created };
}

module.exports = { ensureEmployeeProfile, syncAllStaffEmployeeProfiles, isStaffUser };
