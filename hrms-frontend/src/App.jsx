import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import ProtectedRoute from './components/ProtectedRoute';
import FeatureGuard from './components/FeatureGuard';
import ThemeBootstrap from './components/ThemeBootstrap';
import ScrollToTop from './components/ScrollToTop';

const LandingPage        = lazy(() => import('./pages/LandingPage'));
const LoginPage          = lazy(() => import('./pages/LoginPage'));
const CareersPage        = lazy(() => import('./pages/CareersPage'));
const JobApplyPage       = lazy(() => import('./pages/JobApplyPage'));
const ApplicationStatusPage = lazy(() => import('./pages/ApplicationStatusPage'));
const SignupPage           = lazy(() => import('./pages/SignupPage'));
const CareersLoginPage     = lazy(() => import('./pages/CareersLoginPage'));
const ApplicantDashboard   = lazy(() => import('./pages/dashboards/ApplicantDashboard'));
const UsersAdminPage      = lazy(() => import('./pages/admin/UsersAdminPage'));
const RolesAdminPage      = lazy(() => import('./pages/admin/RolesAdminPage'));
const FeaturesAdminPage   = lazy(() => import('./pages/admin/FeaturesAdminPage'));
const SessionsAdminPage   = lazy(() => import('./pages/admin/SessionsAdminPage'));
const AdminDashboard     = lazy(() => import('./pages/dashboards/AdminDashboard'));
const ManagerDashboard   = lazy(() => import('./pages/dashboards/ManagerDashboard'));
const RecruiterDashboard = lazy(() => import('./pages/dashboards/RecruiterDashboard'));
const EmployeeDashboard  = lazy(() => import('./pages/dashboards/EmployeeDashboard'));
const UnauthorizedPage   = lazy(() => import('./pages/UnauthorizedPage'));

// Admin sub-pages
const EmployeesPage   = lazy(() => import('./pages/admin/EmployeesPage'));
const RecruitmentPage = lazy(() => import('./pages/admin/RecruitmentPage'));
const PayrollPage     = lazy(() => import('./pages/admin/PayrollPage'));
const PerformancePage = lazy(() => import('./pages/admin/PerformancePage'));
const AttendancePage  = lazy(() => import('./pages/admin/AttendancePage'));
const LeavesPage      = lazy(() => import('./pages/admin/LeavesPage'));
const MyLeavePage     = lazy(() => import('./pages/employee/MyLeavePage'));
const ManagerApprovalsPage = lazy(() => import('./pages/manager/ManagerApprovalsPage'));
const ReportsPage     = lazy(() => import('./pages/admin/ReportsPage'));
const SettingsPage    = lazy(() => import('./pages/admin/SettingsPage'));
const AiInterviewPage = lazy(() => import('./pages/admin/AiInterviewPage'));

const Loading = () => (
  <div style={{ minHeight:'100vh', background:'#ffffff', display:'flex', alignItems:'center', justifyContent:'center' }}>
    <div style={{ width:40, height:40, border:'2px solid #1B263B', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
  </div>
);

const STAFF_ROLES = ['management_admin', 'senior_manager', 'hr_recruiter', 'employee'];
const StaffGuard  = ({ children }) => <ProtectedRoute allowedRoles={STAFF_ROLES}>{children}</ProtectedRoute>;
const AdminGuard  = StaffGuard;
const ManagerGuard   = ({ children }) => <ProtectedRoute allowedRoles={['senior_manager','management_admin']}>{children}</ProtectedRoute>;
const RecruiterGuard = ({ children }) => <ProtectedRoute allowedRoles={['hr_recruiter','management_admin']}>{children}</ProtectedRoute>;
const EmployeeGuard  = ({ children }) => <ProtectedRoute allowedRoles={['employee','management_admin','senior_manager','hr_recruiter']}>{children}</ProtectedRoute>;
const ApplicantGuard = ({ children }) => <ProtectedRoute allowedRoles={['applicant']}>{children}</ProtectedRoute>;

const FG = ({ feature, minAccess, children }) => (
  <FeatureGuard feature={feature} minAccess={minAccess}>{children}</FeatureGuard>
);

export default function App() {
  return (
    <BrowserRouter>
      <ThemeBootstrap />
      <ScrollToTop />
      <Suspense fallback={<Loading />}>
        <Routes>
          {/* Public */}
          <Route path="/"             element={<LandingPage />} />
          <Route path="/login"        element={<LoginPage />} />
          <Route path="/signup"      element={<SignupPage />} />
          <Route path="/careers/login" element={<CareersLoginPage />} />
          <Route path="/careers"      element={<CareersPage />} />
          <Route path="/careers/:slug" element={<JobApplyPage />} />
          <Route path="/application-status" element={<ApplicationStatusPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          {/* Admin dashboard */}
          <Route path="/dashboard/admin"             element={<AdminGuard><AdminDashboard /></AdminGuard>} />
          <Route path="/dashboard/admin/employees"   element={<AdminGuard><EmployeesPage /></AdminGuard>} />
          <Route path="/dashboard/admin/recruitment" element={<AdminGuard><RecruitmentPage /></AdminGuard>} />
          <Route path="/dashboard/admin/payroll"     element={<AdminGuard><PayrollPage /></AdminGuard>} />
          <Route path="/dashboard/admin/performance" element={<AdminGuard><PerformancePage /></AdminGuard>} />
          <Route path="/dashboard/admin/attendance"  element={<AdminGuard><AttendancePage /></AdminGuard>} />
          <Route path="/dashboard/admin/leaves"     element={<AdminGuard><LeavesPage /></AdminGuard>} />
          <Route path="/dashboard/admin/ai-interview" element={<AdminGuard><AiInterviewPage /></AdminGuard>} />
          <Route path="/dashboard/admin/reports"     element={<AdminGuard><ReportsPage /></AdminGuard>} />
          <Route path="/dashboard/admin/settings"    element={<AdminGuard><SettingsPage /></AdminGuard>} />
          <Route path="/dashboard/admin/users"      element={<AdminGuard><FG feature="users"><UsersAdminPage /></FG></AdminGuard>} />
          <Route path="/dashboard/admin/roles"       element={<AdminGuard><FG feature="roles"><RolesAdminPage /></FG></AdminGuard>} />
          <Route path="/dashboard/admin/features"    element={<AdminGuard><FG feature="roles"><FeaturesAdminPage /></FG></AdminGuard>} />
          <Route path="/dashboard/admin/sessions"    element={<AdminGuard><FG feature="sessions"><SessionsAdminPage /></FG></AdminGuard>} />

          <Route path="/dashboard/applicant" element={<ApplicantGuard><ApplicantDashboard /></ApplicantGuard>} />

          {/* Manager */}
          <Route path="/dashboard/manager"             element={<ManagerGuard><ManagerDashboard /></ManagerGuard>} />
          <Route path="/dashboard/manager/team"        element={<ManagerGuard><ManagerDashboard /></ManagerGuard>} />
          <Route path="/dashboard/manager/attendance"  element={<ManagerGuard><AttendancePage /></ManagerGuard>} />
          <Route path="/dashboard/manager/performance" element={<ManagerGuard><PerformancePage /></ManagerGuard>} />
          <Route path="/dashboard/manager/approvals"   element={<ManagerGuard><ManagerApprovalsPage /></ManagerGuard>} />
          <Route path="/dashboard/manager/reports"     element={<ManagerGuard><ReportsPage /></ManagerGuard>} />

          {/* Recruiter */}
          <Route path="/dashboard/recruiter"            element={<RecruiterGuard><RecruiterDashboard /></RecruiterGuard>} />
          <Route path="/dashboard/recruiter/jobs"       element={<RecruiterGuard><RecruitmentPage /></RecruiterGuard>} />
          <Route path="/dashboard/recruiter/candidates" element={<RecruiterGuard><RecruitmentPage /></RecruiterGuard>} />
          <Route path="/dashboard/recruiter/screening"  element={<RecruiterGuard><RecruitmentPage /></RecruiterGuard>} />
          <Route path="/dashboard/recruiter/interviews" element={<RecruiterGuard><RecruitmentPage /></RecruiterGuard>} />
          <Route path="/dashboard/recruiter/ai-interview" element={<RecruiterGuard><AiInterviewPage /></RecruiterGuard>} />
          <Route path="/dashboard/recruiter/offers"     element={<RecruiterGuard><RecruitmentPage /></RecruiterGuard>} />

          {/* Employee */}
          <Route path="/dashboard/employee"             element={<EmployeeGuard><EmployeeDashboard /></EmployeeGuard>} />
          <Route path="/dashboard/employee/attendance"  element={<EmployeeGuard><AttendancePage /></EmployeeGuard>} />
          <Route path="/dashboard/employee/leave"       element={<EmployeeGuard><MyLeavePage /></EmployeeGuard>} />
          <Route path="/dashboard/employee/payslips"    element={<EmployeeGuard><PayrollPage /></EmployeeGuard>} />
          <Route path="/dashboard/employee/performance" element={<EmployeeGuard><PerformancePage /></EmployeeGuard>} />
          <Route path="/dashboard/employee/profile"     element={<EmployeeGuard><EmployeeDashboard /></EmployeeGuard>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
