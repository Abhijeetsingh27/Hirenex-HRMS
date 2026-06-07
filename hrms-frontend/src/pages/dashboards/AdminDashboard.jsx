import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import DashboardLayout from '../../components/layout/DashboardLayout';
import AppIcon from '../../components/icons/AppIcon';
import useAuthStore from '../../store/authStore';
import api from '../../utils/api';
import { canAccess } from '../../utils/permissions';
import { initials } from '../../utils/format';
import { fonts } from '../../theme/colors';
import useAppTheme from '../../hooks/useAppTheme';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid } from 'recharts';

const QUICK_LINKS = [
  { label: 'Employees', path: '/dashboard/admin/employees', iconName: 'employees', feature: 'employees' },
  { label: 'Recruitment', path: '/dashboard/admin/recruitment', iconName: 'recruitment', feature: 'recruitment' },
  { label: 'AI Interview', path: '/dashboard/admin/ai-interview', iconName: 'interview', feature: 'recruitment' },
  { label: 'Payroll', path: '/dashboard/admin/payroll', iconName: 'payroll', feature: 'payroll' },
  { label: 'Attendance', path: '/dashboard/admin/attendance', iconName: 'attendance', feature: 'attendance' },
  { label: 'Leaves', path: '/dashboard/admin/leaves', iconName: 'leaves', feature: 'leaves' },
  { label: 'Users', path: '/dashboard/admin/users', iconName: 'users', feature: 'users' },
  { label: 'Roles', path: '/dashboard/admin/roles', iconName: 'roles', feature: 'roles' },
  { label: 'Sessions', path: '/dashboard/admin/sessions', iconName: 'sessions', feature: 'sessions' },
  { label: 'Settings', path: '/dashboard/admin/settings', iconName: 'settings', feature: 'settings' },
];

const PIE_COLORS = ['#778DA9', '#415A77', '#2D6A4F', '#BC6C25', '#9B2226'];

export default function AdminDashboard() {
  const { user } = useAuthStore();
  const { colors, chart } = useAppTheme();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats')
      .then(({ data }) => setStats(data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const hireData = stats?.hireTrend?.map((h) => ({ m: h.month, v: h.hires })) || [];
  const deptData = stats?.deptBreakdown || [];
  const totalDept = deptData.reduce((s, d) => s + d.value, 0) || 1;

  const STAT_CARDS = [
    { iconName: 'employees', label: 'Total Employees', value: stats?.employees?.total ?? '—', sub: `${stats?.employees?.active ?? 0} active`, color: colors.accent, feature: 'employees' },
    { iconName: 'recruitment', label: 'Open Positions', value: stats?.recruitment?.openJobs ?? '—', sub: `${stats?.recruitment?.totalCandidates ?? 0} applicants`, color: colors.slate, feature: 'recruitment' },
    { iconName: 'check', label: 'Present Today', value: stats?.attendance?.present ?? '—', sub: `of ${stats?.attendance?.total ?? 0} employees`, color: colors.success, feature: 'attendance' },
    { iconName: 'ai', label: 'AI Screened Today', value: stats?.recruitment?.screenedToday ?? '—', sub: `${stats?.pendingLeaves ?? 0} leave requests pending`, color: colors.warning, feature: 'ai_screening' },
  ].filter(s => canAccess(user, s.feature, 'read'));

  const quickLinks = QUICK_LINKS.filter(l => canAccess(user, l.feature, 'read'));

  return (
    <DashboardLayout title={`Welcome back, ${user?.firstName || 'Admin'}`} subtitle="Company overview and workforce analytics">
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
        {quickLinks.map(link => (
          <Link key={link.path} to={link.path} style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px',
            borderRadius: 10, textDecoration: 'none', fontSize: '.85rem', fontWeight: 600,
            background: colors.surface, border: `1px solid ${colors.border}`,
            color: colors.slate,
          }}>
            <AppIcon name={link.iconName} size={14} color={colors.accent} />
            {link.label}
          </Link>
        ))}
      </div>

      {loading && <div style={{ color: colors.textSubtle, marginBottom: 16 }}>Loading dashboard...</div>}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {STAT_CARDS.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="rounded-2xl p-6" style={{ background: colors.card, border: `1px solid ${colors.border}`, boxShadow: '0 2px 12px rgba(27,38,59,0.06)' }}>
            <div className="mb-3"><AppIcon name={s.iconName} size={22} color={s.color} /></div>
            <div className="text-3xl font-black mb-1" style={{ fontFamily: fonts.heading, color: s.color }}>{s.value}</div>
            <div className="font-semibold text-sm" style={{ color: colors.navy }}>{s.label}</div>
            <div className="text-xs mt-1" style={{ color: colors.textSubtle }}>{s.sub}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="lg:col-span-2 rounded-2xl p-6" style={{ background: colors.surface, border: `1px solid ${colors.border}` }}>
          <h3 className="text-lg font-bold mb-5" style={{ fontFamily: fonts.heading, color: colors.navy }}>Hiring Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={hireData}>
              <defs>
                <linearGradient id="hg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={colors.accent} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={colors.accent} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={chart.cartesianGrid} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="m" stroke={chart.axisStroke} tick={chart.axisTick} axisLine={false} tickLine={false} />
              <YAxis stroke={chart.axisStroke} tick={chart.axisTick} axisLine={false} tickLine={false} />
              <Tooltip {...chart.tooltip} />
              <Area type="monotone" dataKey="v" stroke={colors.accent} strokeWidth={2.5} fill="url(#hg)" dot={{ fill: colors.accent, r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="rounded-2xl p-6" style={{ background: colors.surface, border: `1px solid ${colors.border}` }}>
          <h3 className="text-lg font-bold mb-4" style={{ fontFamily: fonts.heading, color: colors.navy }}>Departments</h3>
          {deptData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={deptData} cx="50%" cy="50%" innerRadius={38} outerRadius={60} paddingAngle={3} dataKey="value">
                    {deptData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip {...chart.tooltip} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {deptData.map((d, i) => (
                  <div key={d.name} className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: PIE_COLORS[i] }} />
                      <span className="text-xs" style={{ color: colors.chartText }}>{d.name}</span>
                    </div>
                    <span className="text-xs font-bold" style={{ color: colors.navy }}>{Math.round((d.value / totalDept) * 100)}%</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-sm" style={{ color: colors.textSubtle }}>No department data yet</div>
          )}
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="rounded-2xl p-6 mb-6" style={{ background: colors.surface, border: `1px solid ${colors.border}` }}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: colors.slate }}>
            <AppIcon name="ai" size={18} color={colors.navy} />
          </div>
          <h3 className="text-lg font-bold" style={{ fontFamily: fonts.heading, color: colors.navy }}>Quick Insights</h3>
          <div className="ml-auto text-xs font-semibold px-3 py-1 rounded-full" style={{ background: 'rgba(119,141,169,0.15)', color: colors.accent, border: `1px solid ${colors.border}` }}>Live</div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { iconName: 'payroll', color: colors.accent, title: 'Payroll This Month', desc: `₹${((stats?.payroll?.total ?? 0) / 100000).toFixed(1)}L total · ${stats?.payroll?.processed ?? 0} processed`, feature: 'payroll' },
            { iconName: 'leaves', color: colors.warning, title: 'Pending Leaves', desc: `${stats?.pendingLeaves ?? 0} leave requests awaiting approval.`, feature: 'leaves' },
            { iconName: 'performance', color: colors.success, title: 'Workforce', desc: `${stats?.employees?.onLeave ?? 0} employees currently on leave.`, feature: 'employees' },
          ].filter(item => canAccess(user, item.feature, 'read')).map(item => (
            <div key={item.title} className="rounded-xl p-4" style={{ background: colors.surface, border: `1px solid ${colors.border}` }}>
              <div className="mb-2"><AppIcon name={item.iconName} size={20} color={item.color} /></div>
              <div className="font-bold mb-1 text-sm" style={{ color: item.color }}>{item.title}</div>
              <div className="text-xs leading-relaxed" style={{ color: colors.textMuted }}>{item.desc}</div>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
        className="rounded-2xl p-6" style={{ background: colors.surface, border: `1px solid ${colors.border}` }}>
        <h3 className="text-lg font-bold mb-5" style={{ fontFamily: fonts.heading, color: colors.navy }}>Recent Employees</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr style={{ borderBottom: `1px solid ${colors.borderLight}` }}>
                {['Employee', 'Role', 'Department', 'Status'].map(h => (
                  <th key={h} className="text-left pb-3 px-2 text-xs font-bold uppercase tracking-widest" style={{ color: colors.textSubtle }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(stats?.recentEmployees || []).map(emp => (
                <tr key={emp._id} style={{ borderBottom: `1px solid ${colors.borderLight}` }}>
                  <td className="py-3.5 px-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: colors.slate, color: colors.white }}>
                        {initials(emp.firstName, emp.lastName)}
                      </div>
                      <span className="font-medium" style={{ color: colors.navy }}>{emp.firstName} {emp.lastName}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-2" style={{ color: colors.textMuted }}>{emp.designation}</td>
                  <td className="py-3.5 px-2" style={{ color: colors.textMuted }}>{emp.department}</td>
                  <td className="py-3.5 px-2">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{
                      background: emp.status === 'Active' ? 'rgba(45,106,79,0.2)' : 'rgba(188,108,37,0.2)',
                      color: emp.status === 'Active' ? colors.success : colors.warning,
                    }}>{emp.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!stats?.recentEmployees?.length && (
            <div className="text-center py-8 text-sm" style={{ color: colors.textSubtle }}>No employees yet — add some from the Employees page</div>
          )}
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
