const Role = require('../models/Role');
const User = require('../models/User');
const Job = require('../models/Job');
const { ensureEmployeeProfile } = require('../utils/ensureEmployeeProfile');
const { DEFAULT_ROLE_PERMISSIONS, SUPER_ADMIN_TEST_ROLES } = require('../config/features');
const { SUPER_ADMIN_TEST_EMAIL } = require('../config/testAccount');
const { uniqueJobSlug } = require('../utils/slugify');
const { clearRoleCache } = require('../utils/permissions');

const ROLE_NAMES = {
  management_admin: 'Management Admin',
  senior_manager: 'Senior Manager',
  hr_recruiter: 'HR Recruiter',
  employee: 'Employee',
  applicant: 'Applicant',
};

/** Test account only — not a role. All four staff roles on one user for QA. */
const FIRST_USER_ROLES = SUPER_ADMIN_TEST_ROLES;

const FIRST_ADMIN = {
  firstName: 'Super',
  lastName: 'Admin',
  email: SUPER_ADMIN_TEST_EMAIL,
  password: process.env.SEED_ADMIN_PASSWORD || 'Hirenex@2024',
  role: 'management_admin',
  roles: FIRST_USER_ROLES,
  employeeId: 'HNX00001',
  department: 'Management',
  designation: 'Test Account (all 4 roles)',
};

async function seedRoles() {
  for (const [roleKey, permissions] of Object.entries(DEFAULT_ROLE_PERMISSIONS)) {
    await Role.findOneAndUpdate(
      { roleKey },
      {
        roleKey,
        name: ROLE_NAMES[roleKey],
        description: roleKey === 'management_admin'
          ? 'Platform access control — users, roles, sessions'
          : `System role: ${ROLE_NAMES[roleKey]}`,
        permissions,
        isSystem: true,
        isActive: true,
      },
      { upsert: true, new: true }
    );
  }
  clearRoleCache();
}

async function backfillJobSlugs() {
  const jobs = await Job.find({
    $or: [{ slug: { $exists: false } }, { slug: null }, { slug: '' }],
  });
  for (const job of jobs) {
    job.slug = await uniqueJobSlug(Job, job.title, job._id);
    await job.save();
  }
  return jobs.length;
}

async function seedFirstUser() {
  const userCount = await User.countDocuments();
  const existing = await User.findOne({ email: FIRST_ADMIN.email });

  if (existing) {
    let updated = false;
    if (!existing.roles?.length || existing.roles.length < FIRST_USER_ROLES.length) {
      existing.roles = FIRST_USER_ROLES;
      existing.role = 'management_admin';
      updated = true;
    }
    if (updated) {
      await existing.save();
      console.log(`[seed] Updated ${existing.email} with super-admin staff roles`);
    }
    await ensureEmployeeProfile(existing);
    return { created: false, updated };
  }

  if (userCount > 0) {
    return { created: false, updated: false, skipped: true };
  }

  const user = await User.create(FIRST_ADMIN);
  await ensureEmployeeProfile(user);
  console.log(`[seed] Test account created: ${FIRST_ADMIN.email} (all 4 roles — not a separate role)`);
  return { created: true, updated: false };
}

async function runSeed() {
  await seedRoles();
  const roleCount = await Role.countDocuments({ isSystem: true });
  const slugCount = await backfillJobSlugs();
  const userResult = await seedFirstUser();
  console.log(`[seed] ${roleCount} system roles in database`);
  return { slugCount, roleCount, ...userResult };
}

module.exports = { runSeed, FIRST_USER_ROLES, FIRST_ADMIN };
