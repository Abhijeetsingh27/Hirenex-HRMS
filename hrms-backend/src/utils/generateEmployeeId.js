const User = require('../models/User');
const Employee = require('../models/Employee');

/** Next HNX id from max existing employeeId in User + Employee collections */
async function generateNextEmployeeId() {
  const ids = await Promise.all([
    User.distinct('employeeId', { employeeId: { $exists: true, $nin: [null, ''] } }),
    Employee.distinct('employeeId', { employeeId: { $exists: true, $nin: [null, ''] } }),
  ]);
  const all = [...new Set([...ids[0], ...ids[1]])];
  let max = 0;
  for (const id of all) {
    const m = /^HNX(\d+)$/i.exec(String(id));
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `HNX${String(max + 1).padStart(5, '0')}`;
}

module.exports = { generateNextEmployeeId };
