import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/ui/StatCard';
import AppIcon from '../../components/icons/AppIcon';
import useAuthStore from '../../store/authStore';
import useAppTheme from '../../hooks/useAppTheme';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const attendData = [
  { day: 'Mon', hours: 8.5 }, { day: 'Tue', hours: 9.0 }, { day: 'Wed', hours: 7.5 },
  { day: 'Thu', hours: 8.0 }, { day: 'Fri', hours: 8.5 },
];

const GOALS = [
  { title: 'Complete React Migration',  progress: 75, due: 'Jul 20', status: 'In Progress' },
  { title: 'API Performance Audit',     progress: 40, due: 'Jul 28', status: 'In Progress' },
  { title: 'Unit Test Coverage 80%',    progress: 90, due: 'Jul 15', status: 'Almost Done' },
];

const EmployeeDashboard = () => {
  const { user } = useAuthStore();
  const { colors, chart } = useAppTheme();

  return (
    <DashboardLayout title={`Hi, ${user?.firstName || 'there'}`} subtitle={`${user?.designation || 'Employee'} · ${user?.department || 'General'}`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        <StatCard iconName="check"    label="Days Present"   value="22"  sub="This month"         grad="success" delay={0}   />
        <StatCard iconName="leaves"   label="Leave Balance"  value="12"  sub="Days remaining"     grad="slate"   delay={0.1} />
        <StatCard iconName="recruitment" label="Goals Progress" value="68%" sub="3 active goals" grad="accent"  delay={0.2} />
        <StatCard iconName="award"    label="Performance"    value="88%" sub="Up 5% this quarter" grad="navy"    delay={0.3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="lg:col-span-2 glass rounded-2xl p-6">
          <h3 className="text-lg font-bold mb-6" style={{ color: colors.navy, fontFamily: "'Playfair Display', serif" }}>This Week's Hours</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={attendData} barSize={40}>
              <CartesianGrid stroke={chart.cartesianGrid} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="day" stroke={chart.axisStroke} tick={chart.axisTick} axisLine={false} tickLine={false} />
              <YAxis stroke={chart.axisStroke} tick={chart.axisTick} axisLine={false} tickLine={false} domain={[0, 10]} />
              <Tooltip {...chart.tooltip} />
              <Bar dataKey="hours" fill={colors.accent} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="glass rounded-2xl p-6">
          <h3 className="text-lg font-bold mb-5" style={{ color: colors.navy }}>Quick Actions</h3>
          <div className="space-y-3">
            {[
              { iconName: 'leaves', label: 'Apply for Leave', path: '/dashboard/employee/leave' },
              { iconName: 'payslips', label: 'View Payslip', path: '/dashboard/employee/payslips' },
              { iconName: 'performance', label: 'Update Goals', path: '/dashboard/employee/performance' },
              { iconName: 'users', label: 'Edit Profile', path: '/dashboard/employee/profile' },
            ].map(a => (
              <Link key={a.label} to={a.path}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl transition-all text-left group no-underline"
                style={{ background: 'rgba(27,38,59,0.4)', border: `1px solid ${colors.borderLight}` }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-md flex-shrink-0" style={{ background: colors.slate }}>
                  <AppIcon name={a.iconName} size={16} color={colors.navy} />
                </div>
                <span className="text-base font-medium transition-colors" style={{ color: colors.textMuted }}>{a.label}</span>
                <span className="ml-auto transition-colors" style={{ color: colors.textSubtle }}>→</span>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
        className="glass rounded-2xl p-6 mb-8">
        <h3 className="text-lg font-bold mb-6" style={{ color: colors.navy }}>My Goals</h3>
        <div className="space-y-4">
          {GOALS.map((g, i) => (
            <div key={g.title} className="p-5 rounded-xl" style={{ background: 'rgba(27,38,59,0.4)' }}>
              <div className="flex items-center justify-between mb-3">
                <span className="font-semibold text-base" style={{ color: colors.navy }}>{g.title}</span>
                <div className="flex items-center gap-3">
                  <span className="text-sm" style={{ color: colors.textSubtle }}>Due {g.due}</span>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{
                    background: g.status === 'Almost Done' ? 'rgba(45,106,79,0.2)' : 'rgba(119,141,169,0.2)',
                    color: g.status === 'Almost Done' ? colors.success : colors.accent,
                  }}>{g.status}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 rounded-full h-2.5" style={{ background: 'rgba(119,141,169,0.2)' }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${g.progress}%` }}
                    transition={{ delay: 0.7 + i * 0.1, duration: 0.7 }}
                    className="h-full rounded-full"
                    style={{ background: `linear-gradient(90deg, ${colors.slate}, ${colors.accent})` }}
                  />
                </div>
                <span className="font-bold text-sm w-10 text-right" style={{ color: colors.navy }}>{g.progress}%</span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
        className="glass rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg" style={{ background: colors.slate }}>
            <AppIcon name="ai" size={20} color={colors.navy} />
          </div>
          <h3 className="text-lg font-bold" style={{ color: colors.navy }}>AI Career Recommendations</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { iconName: 'book', title: 'Learn TypeScript', desc: '87% of senior devs at similar companies use TypeScript. Boost your profile.' },
            { iconName: 'activity', title: 'Ready for Promotion', desc: 'Your performance trend suggests you\'re on track for a Senior role in 2 quarters.' },
            { iconName: 'award', title: 'Recommended Course', desc: 'System Design for Engineers — aligns with your current goal trajectory.' },
          ].map(r => (
            <div key={r.title} className="rounded-xl p-5" style={{ background: 'rgba(27,38,59,0.4)', border: `1px solid ${colors.borderLight}` }}>
              <div className="mb-3"><AppIcon name={r.iconName} size={22} color={colors.accent} /></div>
              <div className="font-bold text-base mb-2" style={{ color: colors.navy }}>{r.title}</div>
              <div className="text-sm leading-relaxed" style={{ color: colors.textMuted }}>{r.desc}</div>
            </div>
          ))}
        </div>
      </motion.div>
    </DashboardLayout>
  );
};

export default EmployeeDashboard;
