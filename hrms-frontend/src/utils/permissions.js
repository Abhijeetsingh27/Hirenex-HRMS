const ACCESS_LEVEL = { read: 1, write: 2, admin: 3 };

/** The four system staff roles (Super Admin is NOT a fifth role) */
export const STAFF_ROLES = ['management_admin', 'senior_manager', 'hr_recruiter', 'employee'];

/** All four roles — only assigned together on the test account admin@hirenex.com */
export const SUPER_ADMIN_TEST_ROLES = [...STAFF_ROLES];

export const SUPER_ADMIN_TEST_EMAIL = 'admin@hirenex.com';

export const ROLE_LABELS = {
  management_admin: 'Management Admin',
  senior_manager: 'Senior Manager',
  hr_recruiter: 'HR Recruiter',
  employee: 'Employee',
  applicant: 'Applicant',
};

export function getUserRoleKeys(user) {
  if (!user) return [];
  return user.roles?.length ? [...new Set(user.roles)] : (user.role ? [user.role] : []);
}

/**
 * Super Admin is a test-account label, not a role.
 * True when this user has all four staff roles (seeded admin@hirenex.com).
 */
export function isSuperAdminTestAccount(user) {
  const roles = getUserRoleKeys(user);
  return SUPER_ADMIN_TEST_ROLES.every(r => roles.includes(r));
}

/** @deprecated alias */
export const isSuperAdmin = isSuperAdminTestAccount;

export function getRoleDisplayLabel(user) {
  if (!user) return 'User';
  if (isSuperAdminTestAccount(user)) return 'Super Admin (test account)';
  return getUserRoleKeys(user).map(r => ROLE_LABELS[r] || r).join(' · ');
}

export function canAccess(user, featureKey, minAccess = 'read') {
  if (!user) return false;
  const perm = user.permissions?.find(p => p.key === featureKey);
  if (!perm) return false;
  return ACCESS_LEVEL[perm.access] >= ACCESS_LEVEL[minAccess];
}

export function userHasRole(user, ...roleKeys) {
  if (!user) return false;
  const roles = getUserRoleKeys(user);
  return roleKeys.some(r => roles.includes(r));
}

export const MENU_FEATURES = {
  '/dashboard/admin': 'dashboard',
  '/dashboard/admin/employees': 'employees',
  '/dashboard/admin/recruitment': 'recruitment',
  '/dashboard/admin/ai-interview': 'recruitment',
  '/dashboard/admin/payroll': 'payroll',
  '/dashboard/admin/performance': 'performance',
  '/dashboard/admin/attendance': 'attendance',
  '/dashboard/admin/leaves': 'leaves',
  '/dashboard/admin/reports': 'reports',
  '/dashboard/admin/settings': 'settings',
  '/dashboard/admin/users': 'users',
  '/dashboard/admin/roles': 'roles',
  '/dashboard/admin/features': 'roles',
  '/dashboard/admin/sessions': 'sessions',
  '/dashboard/applicant': 'my_applications',
  '/dashboard/manager': 'dashboard',
  '/dashboard/manager/team': 'employees',
  '/dashboard/manager/attendance': 'attendance',
  '/dashboard/manager/performance': 'performance',
  '/dashboard/manager/approvals': 'leaves',
  '/dashboard/manager/reports': 'reports',
  '/dashboard/recruiter': 'dashboard',
  '/dashboard/recruiter/jobs': 'recruitment',
  '/dashboard/recruiter/candidates': 'recruitment',
  '/dashboard/recruiter/screening': 'ai_screening',
  '/dashboard/recruiter/interviews': 'recruitment',
  '/dashboard/recruiter/ai-interview': 'recruitment',
  '/dashboard/recruiter/offers': 'recruitment',
  '/dashboard/employee': 'dashboard',
  '/dashboard/employee/attendance': 'attendance',
  '/dashboard/employee/leave': 'leaves',
  '/dashboard/employee/payslips': 'payroll',
  '/dashboard/employee/performance': 'performance',
  '/dashboard/employee/profile': 'settings',
};

export function getDefaultDashboardRoute(user) {
  if (!user) return '/login';
  if (user.role === 'applicant' && !userHasRole(user, ...STAFF_ROLES)) return '/dashboard/applicant';
  if (userHasRole(user, 'employee') && !userHasRole(user, 'management_admin', 'senior_manager', 'hr_recruiter')) {
    return '/dashboard/employee';
  }
  if (userHasRole(user, 'senior_manager') && !isSuperAdminTestAccount(user) && !userHasRole(user, 'management_admin', 'hr_recruiter')) {
    return '/dashboard/manager/approvals';
  }
  if (canAccess(user, 'recruitment', 'read')) return '/dashboard/admin/recruitment';
  if (canAccess(user, 'users', 'read')) return '/dashboard/admin/users';
  if (canAccess(user, 'employees', 'read')) return '/dashboard/admin/employees';
  if (canAccess(user, 'leaves', 'write')) return '/dashboard/admin/leaves';
  return '/dashboard/admin';
}
