import {
  FiHome, FiUsers, FiTarget, FiDollarSign, FiTrendingUp, FiCalendar,
  FiSun, FiCheck, FiBarChart2, FiUser, FiShield, FiGrid, FiLock,
  FiSettings, FiLogOut, FiFileText, FiSearch, FiBriefcase, FiCpu,
  FiMenu, FiEye, FiEyeOff, FiDownload, FiAlertTriangle, FiZap,
  FiClipboard, FiCreditCard, FiMic, FiBook, FiAward, FiActivity,
} from 'react-icons/fi';
import { colors } from '../../theme/colors';

const ICONS = {
  home: FiHome,
  dashboard: FiBarChart2,
  employees: FiUsers,
  recruitment: FiTarget,
  payroll: FiDollarSign,
  performance: FiTrendingUp,
  attendance: FiCalendar,
  leaves: FiSun,
  approvals: FiCheck,
  reports: FiBarChart2,
  users: FiUser,
  roles: FiShield,
  features: FiGrid,
  sessions: FiLock,
  settings: FiSettings,
  logout: FiLogOut,
  applications: FiClipboard,
  careers: FiBriefcase,
  track: FiSearch,
  payslips: FiCreditCard,
  ai: FiCpu,
  interview: FiMic,
  menu: FiMenu,
  eye: FiEye,
  eyeOff: FiEyeOff,
  download: FiDownload,
  alert: FiAlertTriangle,
  zap: FiZap,
  book: FiBook,
  award: FiAward,
  activity: FiActivity,
  check: FiCheck,
  file: FiFileText,
};

export default function AppIcon({ name, size = 18, color = colors.accent, style, className }) {
  const Icon = ICONS[name] || FiGrid;
  return <Icon size={size} color={color} style={style} className={className} />;
}

/** Minimal 4-point star mark (replaces emoji feature icons on landing) */
export function FeatureMark({ size = 20, color = colors.accent }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 2L14.5 9.5H22L16 14.5L18.5 22L12 17L5.5 22L8 14.5L2 9.5H9.5L12 2Z"
        stroke={color}
        strokeWidth="1.5"
        fill="none"
      />
    </svg>
  );
}
