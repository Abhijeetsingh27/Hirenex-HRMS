export const DEPARTMENTS = ['Engineering', 'Design', 'Product', 'HR', 'Analytics', 'Sales', 'Finance', 'Marketing'];

export const DESIGNATIONS_BY_DEPT = {
  Engineering: ['Software Engineer', 'Senior Software Engineer', 'Tech Lead', 'Engineering Manager', 'DevOps Engineer', 'QA Engineer'],
  Design: ['UI Designer', 'UX Designer', 'Senior UX Designer', 'Design Lead', 'Product Designer'],
  Product: ['Product Analyst', 'Product Manager', 'Senior Product Manager', 'Product Owner'],
  HR: ['HR Executive', 'HR Recruiter', 'Senior HR Manager', 'HR Business Partner'],
  Analytics: ['Data Analyst', 'Senior Data Analyst', 'Analytics Manager', 'BI Developer'],
  Sales: ['Sales Executive', 'Account Manager', 'Sales Manager', 'Business Development Manager'],
  Finance: ['Accountant', 'Senior Accountant', 'Finance Analyst', 'Finance Manager'],
  Marketing: ['Marketing Executive', 'Content Strategist', 'Digital Marketing Manager', 'Brand Manager'],
};

export function getDesignations(department) {
  return DESIGNATIONS_BY_DEPT[department] || DESIGNATIONS_BY_DEPT.Engineering;
}
