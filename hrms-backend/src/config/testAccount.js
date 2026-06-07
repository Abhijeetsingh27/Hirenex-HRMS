/**
 * Super Admin is NOT a system role.
 *
 * There are exactly four staff roles:
 *   management_admin | senior_manager | hr_recruiter | employee
 *
 * "Super Admin" is only the seeded TEST ACCOUNT (admin@hirenex.com) that has
 * all four roles assigned so you can test the full application in one login.
 */
const { STAFF_ROLES } = require('./features');

const SUPER_ADMIN_TEST_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@hirenex.com';

function isSuperAdminTestAccount(user) {
  if (!user) return false;
  const roles = user.roles?.length ? user.roles : (user.role ? [user.role] : []);
  return STAFF_ROLES.every(r => roles.includes(r));
}

module.exports = { SUPER_ADMIN_TEST_EMAIL, isSuperAdminTestAccount, STAFF_ROLES };
