import { NavLink, useNavigate, Link } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { canAccess, MENU_FEATURES, userHasRole, getRoleDisplayLabel } from '../../utils/permissions';
import AppIcon from '../icons/AppIcon';
import { colors, fonts } from '../../theme/colors';

const NAV_ITEMS = [
  { type: 'label', label: 'Workforce' },
  { label: 'Dashboard', iconName: 'dashboard', path: '/dashboard/admin' },
  { label: 'Employees', iconName: 'employees', path: '/dashboard/admin/employees' },
  { label: 'Recruitment', iconName: 'recruitment', path: '/dashboard/admin/recruitment' },
  { label: 'AI Interview', iconName: 'interview', path: '/dashboard/admin/ai-interview' },
  { label: 'Payroll', iconName: 'payroll', path: '/dashboard/admin/payroll' },
  { label: 'Performance', iconName: 'performance', path: '/dashboard/admin/performance' },
  { label: 'Attendance', iconName: 'attendance', path: '/dashboard/admin/attendance' },
  { label: 'Leaves', iconName: 'leaves', path: '/dashboard/admin/leaves' },
  { label: 'Team Approvals', iconName: 'approvals', path: '/dashboard/manager/approvals' },
  { label: 'Reports', iconName: 'reports', path: '/dashboard/admin/reports' },
  { type: 'label', label: 'Access Control' },
  { label: 'Users', iconName: 'users', path: '/dashboard/admin/users' },
  { label: 'Roles', iconName: 'roles', path: '/dashboard/admin/roles' },
  { label: 'Features', iconName: 'features', path: '/dashboard/admin/features' },
  { label: 'Sessions', iconName: 'sessions', path: '/dashboard/admin/sessions' },
  { type: 'label', label: 'Self Service' },
  { label: 'My Leave', iconName: 'leaves', path: '/dashboard/employee/leave' },
  { label: 'My Payslips', iconName: 'payslips', path: '/dashboard/employee/payslips' },
  { label: 'My Attendance', iconName: 'attendance', path: '/dashboard/employee/attendance' },
  { type: 'label', label: 'System' },
  { label: 'Settings', iconName: 'settings', path: '/dashboard/admin/settings' },
];

const APPLICANT_MENU = [
  { label: 'My Applications', iconName: 'applications', path: '/dashboard/applicant' },
  { label: 'Browse Jobs', iconName: 'careers', path: '/careers', external: true },
  { label: 'Track by ID', iconName: 'track', path: '/application-status', external: true },
];

const ROLE_LABELS = {
  management_admin: 'Management Admin',
  senior_manager: 'Senior Manager',
  hr_recruiter: 'HR Recruiter',
  employee: 'Employee',
  applicant: 'Applicant',
};

function buildMenu(user) {
  if (user?.role === 'applicant' && !userHasRole(user, 'management_admin', 'senior_manager', 'hr_recruiter', 'employee')) {
    return APPLICANT_MENU;
  }

  const seen = new Set();
  const result = [];
  let pendingLabel = null;

  for (const item of NAV_ITEMS) {
    if (item.type === 'label') {
      pendingLabel = item;
      continue;
    }
    const feat = MENU_FEATURES[item.path];
    if (feat && !canAccess(user, feat, 'read')) continue;
    if (seen.has(item.path)) continue;
    seen.add(item.path);
    if (pendingLabel) {
      result.push(pendingLabel);
      pendingLabel = null;
    }
    result.push(item);
  }
  return result;
}

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const menu = buildMenu(user);
  const roleLabel = getRoleDisplayLabel(user);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItemClass = (active) => `sidebar-nav-link${active ? ' active' : ''}`;
  const navItemStyle = {
    display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px',
    borderRadius: 12, textDecoration: 'none', fontSize: '.875rem', fontWeight: 500,
    marginBottom: 4,
  };

  return (
    <>
      {open && (
        <div onClick={onClose} className="sidebar-backdrop" style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 40,
        }} />
      )}

      <aside className={`dashboard-sidebar${open ? ' open' : ''}`} style={{
        width: 240, flexShrink: 0, height: '100vh',
        background: colors.navy,
        borderRight: `1px solid ${colors.borderLight}`,
        display: 'flex', flexDirection: 'column',
        fontFamily: fonts.body,
      }}>
        <div style={{ padding: '20px 16px', borderBottom: `1px solid ${colors.borderLight}` }}>
          <div style={{
            fontSize: '1.35rem', fontWeight: 700, fontFamily: fonts.heading,
            color: colors.textOnDark, letterSpacing: '.02em',
          }}>Hirenex</div>
          <div style={{ fontSize: '.65rem', marginTop: 4, textTransform: 'uppercase', letterSpacing: '.06em', color: colors.textSubtleOnDark, lineHeight: 1.4 }}>
            {roleLabel || 'User'}
          </div>
        </div>

        <div style={{ margin: '12px', padding: 12, borderRadius: 12, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
              background: colors.slate,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '.75rem', fontWeight: 700, color: colors.white,
            }}>{user?.firstName?.[0]}{user?.lastName?.[0]}</div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ color: colors.textOnDark, fontWeight: 600, fontSize: '.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.firstName} {user?.lastName}
              </div>
              <div style={{ color: colors.textSubtleOnDark, fontSize: '.7rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.email}
              </div>
            </div>
          </div>
        </div>

        <div style={{ padding: '4px 12px' }}>
          <Link to="/" onClick={onClose} className="sidebar-home-link" style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: '8px 12px',
            borderRadius: 10, textDecoration: 'none', fontSize: '.85rem',
          }}>
            <AppIcon name="home" size={16} />
            <span>Back to Home</span>
          </Link>
        </div>

        <nav style={{ flex: 1, padding: '8px 12px', overflowY: 'auto' }}>
          {menu.map((item, idx) => {
            if (item.type === 'label') {
              return (
                <div key={`${item.label}-${idx}`} style={{
                  fontSize: '.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.1em',
                  color: colors.textSubtleOnDark, padding: '12px 12px 6px', marginTop: idx > 0 ? 8 : 0,
                }}>{item.label}</div>
              );
            }
            const content = (
              <>
                <AppIcon name={item.iconName} size={16} color={colors.accent} />
                <span>{item.label}</span>
              </>
            );
            if (item.external) {
              return (
                <Link key={item.path} to={item.path} onClick={onClose} className="sidebar-nav-link" style={navItemStyle}>
                  {content}
                </Link>
              );
            }
            return (
              <NavLink key={item.path} to={item.path} end onClick={onClose}
                className={({ isActive }) => navItemClass(isActive)} style={navItemStyle}>
                {content}
              </NavLink>
            );
          })}
        </nav>

        <div style={{ padding: '12px', borderTop: `1px solid ${colors.borderLight}` }}>
          <button onClick={handleLogout} className="sidebar-logout-btn" style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 12,
            padding: '10px 12px', borderRadius: 12, border: 'none', cursor: 'pointer',
            background: 'transparent', color: colors.danger, fontSize: '.875rem', fontWeight: 600,
          }}>
            <AppIcon name="logout" size={16} color={colors.danger} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <style>{`
        .dashboard-sidebar .sidebar-nav-link {
          color: rgba(255, 255, 255, 0.82);
          background: transparent;
          border: 1px solid transparent;
          transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
        }
        .dashboard-sidebar .sidebar-nav-link:hover {
          color: #ffffff;
          background: rgba(255, 255, 255, 0.12);
          border-color: rgba(255, 255, 255, 0.15);
        }
        .dashboard-sidebar .sidebar-nav-link.active,
        .dashboard-sidebar .sidebar-nav-link[aria-current="page"] {
          color: #ffffff;
          background: rgba(255, 255, 255, 0.16);
          border-color: rgba(255, 255, 255, 0.22);
          font-weight: 600;
        }
        .dashboard-sidebar .sidebar-home-link {
          color: rgba(255, 255, 255, 0.75);
          transition: background 0.15s ease, color 0.15s ease;
        }
        .dashboard-sidebar .sidebar-home-link:hover {
          color: #ffffff;
          background: rgba(255, 255, 255, 0.1);
        }
        .dashboard-sidebar .sidebar-logout-btn:hover {
          background: rgba(155, 34, 38, 0.15);
        }
        @media (max-width: 768px) {
          .sidebar-backdrop { display: block; }
          .dashboard-sidebar { position: fixed !important; top: 0; left: 0; z-index: 50; transform: translateX(-100%); transition: transform 0.25s ease; }
          .dashboard-sidebar.open { transform: translateX(0); }
        }
        @media (min-width: 769px) {
          .sidebar-backdrop { display: none !important; }
          .dashboard-sidebar { position: sticky !important; top: 0; transform: none !important; }
        }
      `}</style>
    </>
  );
}
