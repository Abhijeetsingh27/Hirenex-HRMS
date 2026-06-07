/**
 * Hirenex system features — access: 'read' | 'write' | 'admin'
 *
 * ROLES (staff):
 *   management_admin — platform access control (users, roles, sessions)
 *   senior_manager   — team management, leave step 1
 *   hr_recruiter     — recruitment, AI screening, leave step 2
 *   employee         — self-service (leave, payslips, attendance)
 *
 * Super Admin is NOT a fifth role — it is the seeded test account (admin@hirenex.com)
 * with all four staff roles above assigned. Permissions = union of those roles.
 * A user with only management_admin gets ONLY that role's features below.
 */
const SYSTEM_FEATURES = [
  { key: 'dashboard',       name: 'Dashboard',        description: 'View role dashboard and analytics' },
  { key: 'employees',       name: 'Employees',        description: 'Manage employee records' },
  { key: 'recruitment',     name: 'Recruitment',      description: 'Jobs, candidates, pipeline' },
  { key: 'ai_screening',    name: 'AI Screening',     description: 'Resume parsing and AI scoring' },
  { key: 'payroll',         name: 'Payroll',          description: 'Salary processing and payslips' },
  { key: 'performance',     name: 'Performance',      description: 'Reviews and ratings' },
  { key: 'attendance',      name: 'Attendance',       description: 'Check-in/out and records' },
  { key: 'leaves',          name: 'Leaves',           description: 'Leave applications and approvals' },
  { key: 'reports',         name: 'Reports',          description: 'HR reports and exports' },
  { key: 'settings',        name: 'Settings',         description: 'Profile and workspace settings' },
  { key: 'users',           name: 'User Management',  description: 'Create and manage user accounts' },
  { key: 'roles',           name: 'Role Management',  description: 'Define roles and feature access' },
  { key: 'careers',         name: 'Careers Page',     description: 'Public job listings (read-only admin)' },
  { key: 'notifications',   name: 'Notifications',    description: 'Email alerts and templates' },
  { key: 'sessions',        name: 'Session Management', description: 'View and revoke active login sessions' },
  { key: 'applicants',      name: 'Registered Applicants', description: 'Careers portal signups and their applications' },
  { key: 'my_applications', name: 'My Applications', description: 'Applicant job application tracking' },
];

/** Staff roles — applicants register via careers portal only */
const STAFF_ROLES = ['management_admin', 'senior_manager', 'hr_recruiter', 'employee'];

/** All four staff roles — assigned together only on the Super Admin test account */
const SUPER_ADMIN_TEST_ROLES = [...STAFF_ROLES];

const DEFAULT_ROLE_PERMISSIONS = {
  management_admin: [
    { key: 'dashboard', access: 'read' },
    { key: 'users', access: 'admin' },
    { key: 'roles', access: 'admin' },
    { key: 'sessions', access: 'admin' },
    { key: 'settings', access: 'admin' },
    { key: 'reports', access: 'read' },
    { key: 'notifications', access: 'admin' },
  ],
  senior_manager: [
    { key: 'dashboard', access: 'read' },
    { key: 'employees', access: 'read' },
    { key: 'attendance', access: 'write' },
    { key: 'performance', access: 'write' },
    { key: 'leaves', access: 'write' },
    { key: 'reports', access: 'read' },
    { key: 'settings', access: 'read' },
  ],
  hr_recruiter: [
    { key: 'dashboard', access: 'read' },
    { key: 'employees', access: 'read' },
    { key: 'recruitment', access: 'write' },
    { key: 'ai_screening', access: 'write' },
    { key: 'applicants', access: 'read' },
    { key: 'careers', access: 'read' },
    { key: 'leaves', access: 'write' },
    { key: 'reports', access: 'read' },
    { key: 'settings', access: 'read' },
  ],
  employee: [
    { key: 'dashboard', access: 'read' },
    { key: 'attendance', access: 'read' },
    { key: 'leaves', access: 'write' },
    { key: 'payroll', access: 'read' },
    { key: 'performance', access: 'read' },
    { key: 'settings', access: 'read' },
  ],
  applicant: [
    { key: 'dashboard', access: 'read' },
    { key: 'my_applications', access: 'read' },
    { key: 'settings', access: 'read' },
  ],
};

const ACCESS_LEVEL = { read: 1, write: 2, admin: 3 };

module.exports = {
  SYSTEM_FEATURES,
  DEFAULT_ROLE_PERMISSIONS,
  ACCESS_LEVEL,
  STAFF_ROLES,
  SUPER_ADMIN_TEST_ROLES,
};
