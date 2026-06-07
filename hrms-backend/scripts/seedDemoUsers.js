require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');
const Employee = require('../src/models/Employee');
const Job = require('../src/models/Job');
const Candidate = require('../src/models/Candidate');
const { runSeed, FIRST_USER_ROLES } = require('../src/bootstrap/seed');
const { generateNextEmployeeId } = require('../src/utils/generateEmployeeId');
const { ROLE_DEFAULTS } = require('../src/config/company');
const { uniqueJobSlug, generateApplicationRef } = require('../src/utils/slugify');

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || 'Hirenex@2024';

/**
 * Five-tab demo accounts — one login per role (+ applicant).
 * Password for all: DEMO_PASSWORD
 */
const DEMO_USERS = [
  {
    firstName: 'Super', lastName: 'Admin',
    email: 'admin@hirenex.com',
    role: 'management_admin',
    roles: FIRST_USER_ROLES,
    department: 'Management',
    designation: 'Test Account (all 4 roles)',
  },
  {
    firstName: 'Meera', lastName: 'Verma',
    email: 'mgmt@hirenex.com',
    role: 'management_admin',
    roles: ['management_admin'],
    ...ROLE_DEFAULTS.management_admin,
    designation: 'Management Admin (demo)',
  },
  {
    firstName: 'Rajesh', lastName: 'Kumar',
    email: 'manager@hirenex.com',
    role: 'senior_manager',
    roles: ['senior_manager'],
    ...ROLE_DEFAULTS.senior_manager,
  },
  {
    firstName: 'Priya', lastName: 'Sharma',
    email: 'hr@hirenex.com',
    role: 'hr_recruiter',
    roles: ['hr_recruiter'],
    ...ROLE_DEFAULTS.hr_recruiter,
  },
  {
    firstName: 'Arjun', lastName: 'Mehta',
    email: 'employee@hirenex.com',
    role: 'employee',
    roles: ['employee'],
    ...ROLE_DEFAULTS.employee,
    managerEmail: 'manager@hirenex.com',
  },
];

const DEMO_APPLICANT = {
  firstName: 'Sneha',
  lastName: 'Patel',
  email: 'applicant@hirenex.com',
  role: 'applicant',
  roles: ['applicant'],
  phone: '+91 98765 43210',
};

const DEMO_JOB = {
  title: 'Senior Software Engineer',
  department: 'Engineering',
  description: 'Build scalable HRMS features with React and Node.js. Work with AI screening and interview modules.',
  requirements: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'REST APIs'],
  location: 'Bangalore',
  type: 'Full-time',
};

const DEMO_RESUME = `Sneha Patel — Software Engineer
5 years experience in React, Node.js, MongoDB, REST APIs, and TypeScript.
Led frontend for an HR analytics dashboard. Strong communication and teamwork.`;

async function upsertDemoUser(spec, managerEmpId = null) {
  let user = await User.findOne({ email: spec.email });
  if (user) {
    user.firstName = spec.firstName;
    user.lastName = spec.lastName;
    user.role = spec.role;
    user.roles = spec.roles;
    user.department = spec.department;
    user.designation = spec.designation;
    user.isActive = true;
    user.password = DEMO_PASSWORD;
    if (spec.phone) user.phone = spec.phone;
    await user.save();
    await User.findByIdAndUpdate(user._id, { $unset: { refreshToken: 1 } });
  } else {
    user = await User.create({
      firstName: spec.firstName,
      lastName: spec.lastName,
      email: spec.email,
      password: DEMO_PASSWORD,
      role: spec.role,
      roles: spec.roles,
      department: spec.department,
      designation: spec.designation,
      phone: spec.phone,
    });
  }

  if (spec.role === 'applicant') {
    return { user, emp: null };
  }

  let emp = await Employee.findOne({ email: spec.email });
  const employeeId = emp?.employeeId || user.employeeId || await generateNextEmployeeId();
  if (!user.employeeId) {
    user.employeeId = employeeId;
    await user.save();
  }

  if (emp) {
    emp.firstName = spec.firstName;
    emp.lastName = spec.lastName;
    emp.department = spec.department;
    emp.designation = spec.designation;
    emp.role = spec.role;
    emp.userId = user._id;
    emp.managerId = managerEmpId || emp.managerId;
    emp.status = 'Active';
    await emp.save();
  } else {
    emp = await Employee.create({
      userId: user._id,
      employeeId,
      firstName: spec.firstName,
      lastName: spec.lastName,
      email: spec.email,
      department: spec.department,
      designation: spec.designation,
      role: spec.role,
      managerId: managerEmpId,
      salary: spec.role === 'employee' ? 850000 : spec.role === 'senior_manager' ? 2200000 : 1200000,
      joinDate: new Date('2024-01-15'),
      status: 'Active',
      address: { city: 'Bangalore', state: 'Karnataka' },
    });
  }

  return { user, emp };
}

async function upsertApplicant(spec) {
  let user = await User.findOne({ email: spec.email });
  if (user) {
    user.firstName = spec.firstName;
    user.lastName = spec.lastName;
    user.role = 'applicant';
    user.roles = ['applicant'];
    user.phone = spec.phone;
    user.isActive = true;
    user.password = DEMO_PASSWORD;
    await user.save();
    await User.findByIdAndUpdate(user._id, { $unset: { refreshToken: 1, employeeId: 1 } });
  } else {
    user = await User.create({
      firstName: spec.firstName,
      lastName: spec.lastName,
      email: spec.email,
      password: DEMO_PASSWORD,
      role: 'applicant',
      roles: ['applicant'],
      phone: spec.phone,
    });
  }
  return user;
}

async function seedDemoJobAndApplication(hrUser, applicantUser) {
  let job = await Job.findOne({ title: DEMO_JOB.title, status: 'Active' });
  if (!job) {
    const slug = await uniqueJobSlug(Job, DEMO_JOB.title);
    job = await Job.create({
      ...DEMO_JOB,
      slug,
      status: 'Active',
      postedBy: hrUser._id,
      applicationCount: 0,
    });
    console.log(`[demo] Created job: ${job.title}`);
  }

  let candidate = await Candidate.findOne({
    email: applicantUser.email.toLowerCase(),
    jobId: job._id,
  });

  if (!candidate) {
    candidate = await Candidate.create({
      jobId: job._id,
      name: `${applicantUser.firstName} ${applicantUser.lastName}`,
      email: applicantUser.email.toLowerCase(),
      phone: applicantUser.phone,
      resumeText: DEMO_RESUME,
      applicationRef: generateApplicationRef(),
      applicantUserId: applicantUser._id,
      appliedVia: 'careers',
      stage: 'Applied',
    });
    await Job.findByIdAndUpdate(job._id, { $inc: { applicationCount: 1 } });
    console.log(`[demo] Applicant application ref: ${candidate.applicationRef}`);
  } else {
    candidate.applicantUserId = applicantUser._id;
    candidate.appliedVia = 'careers';
    if (!candidate.applicationRef) candidate.applicationRef = generateApplicationRef();
    await candidate.save();
    console.log(`[demo] Applicant application ref: ${candidate.applicationRef}`);
  }

  return { job, candidate };
}

async function seedDemo() {
  await runSeed();

  const managerResult = await upsertDemoUser(DEMO_USERS.find(u => u.email === 'manager@hirenex.com'));
  const mgmtResult = await upsertDemoUser(DEMO_USERS.find(u => u.email === 'mgmt@hirenex.com'));
  const adminResult = await upsertDemoUser(DEMO_USERS.find(u => u.email === 'admin@hirenex.com'));
  const hrResult = await upsertDemoUser(DEMO_USERS.find(u => u.email === 'hr@hirenex.com'));
  const empSpec = DEMO_USERS.find(u => u.email === 'employee@hirenex.com');
  const employeeResult = await upsertDemoUser(empSpec, managerResult.emp._id);

  const applicantUser = await upsertApplicant(DEMO_APPLICANT);
  const { candidate } = await seedDemoJobAndApplication(hrResult.user, applicantUser);

  console.log('\n✅ Demo accounts ready (password for all: ' + DEMO_PASSWORD + ')\n');
  console.log('┌──────┬─────────────────────┬──────────────────────────┬─────────────────────────────┐');
  console.log('│ Tab  │ Role                │ Email                    │ Login URL                   │');
  console.log('├──────┼─────────────────────┼──────────────────────────┼─────────────────────────────┤');
  console.log('│  1   │ Management Admin    │ mgmt@hirenex.com         │ /login                      │');
  console.log('│  2   │ Senior Manager      │ manager@hirenex.com      │ /login                      │');
  console.log('│  3   │ HR Recruiter        │ hr@hirenex.com           │ /login                      │');
  console.log('│  4   │ Employee            │ employee@hirenex.com     │ /login                      │');
  console.log('│  5   │ Applicant           │ applicant@hirenex.com    │ /careers/login              │');
  console.log('├──────┼─────────────────────┼──────────────────────────┼─────────────────────────────┤');
  console.log('│  —   │ All 4 roles (QA)    │ admin@hirenex.com        │ /login (not a separate role)│');
  console.log('└──────┴─────────────────────┴──────────────────────────┴─────────────────────────────┘');
  console.log('\nApplicant demo application ref:', candidate.applicationRef);
  console.log('Leave flow: employee@ → Apply → manager@ → Approve → hr@ → HR Approve\n');

  return { adminResult, mgmtResult, managerResult, hrResult, employeeResult, applicantUser, candidate };
}

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    await seedDemo();
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
