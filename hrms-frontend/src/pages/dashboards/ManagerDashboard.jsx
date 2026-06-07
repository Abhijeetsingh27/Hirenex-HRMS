import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/ui/StatCard';
import AppIcon from '../../components/icons/AppIcon';
import useAuthStore from '../../store/authStore';
import { useEffect, useState } from 'react';
import api from '../../utils/api';
import useAppTheme from '../../hooks/useAppTheme';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts';

const TEAM = [
  { name: 'Arjun Sharma',  role: 'Senior Engineer',  perf: 94, attend: '98%', status: 'Excellent' },
  { name: 'Priya Mehta',   role: 'UX Designer',       perf: 88, attend: '95%', status: 'Good' },
  { name: 'Rohit Verma',   role: 'Junior Dev',         perf: 72, attend: '91%', status: 'Average' },
  { name: 'Sneha Patel',   role: 'QA Engineer',        perf: 85, attend: '97%', status: 'Good' },
];

const radarData = [
  { subject: 'Productivity', A: 88 },
  { subject: 'Quality',      A: 92 },
  { subject: 'Teamwork',     A: 78 },
  { subject: 'Innovation',   A: 85 },
  { subject: 'Attendance',   A: 95 },
];

const ManagerDashboard = () => {
  const { user } = useAuthStore();
  const { colors, chart } = useAppTheme();

  const PERF_STYLE = {
    Excellent: { bg: 'rgba(45,106,79,0.2)', color: colors.success },
    Good: { bg: 'rgba(119,141,169,0.2)', color: colors.accent },
    Average: { bg: 'rgba(188,108,37,0.2)', color: colors.warning },
  };
  const [pendingLeaves, setPendingLeaves] = useState([]);

  useEffect(() => {
    api.get('/leaves', { params: { status: 'Pending' } })
      .then(r => setPendingLeaves(r.data.data || []))
      .catch(() => {});
  }, []);

  return (
    <DashboardLayout title="Team Overview" subtitle={`Welcome, ${user?.firstName} — Senior Manager`}>
      <div style={{ marginBottom: 20 }}>
        <Link to="/dashboard/manager/approvals" style={{
          display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 18px',
          borderRadius: 10, background: 'rgba(188,108,37,0.15)', border: `1px solid ${colors.warning}44`,
          color: colors.warning, textDecoration: 'none', fontWeight: 700, fontSize: '.9rem',
        }}>
          <AppIcon name="approvals" size={16} color={colors.warning} />
          Team Leave Approvals ({pendingLeaves.length} pending)
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        <StatCard iconName="employees" label="Team Size"       value="12"  sub="2 on leave"          grad="navy" delay={0}   />
        <StatCard iconName="performance" label="Avg Performance" value="86%" sub="Up 4% this month"     grad="slate" delay={0.1} />
        <StatCard iconName="check" label="Tasks Completed" value="94%" sub="38 of 40 tasks"       grad="accent" delay={0.2} />
        <StatCard iconName="attendance" label="Pending Approvals" value={String(pendingLeaves.length)} sub="Leave requests" grad="success" delay={0.3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="lg:col-span-2 glass rounded-2xl p-6">
          <h3 className="text-lg font-bold mb-6" style={{ color: colors.navy }}>Team Performance</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: `1px solid ${colors.borderLight}`, color: colors.textSubtle }}>
                  {['Member','Role','Performance','Attendance','Rating'].map(h => (
                    <th key={h} className="text-left pb-3 font-semibold text-base">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TEAM.map(m => {
                  const st = PERF_STYLE[m.status] || PERF_STYLE.Good;
                  return (
                    <tr key={m.name} className="transition-colors" style={{ borderBottom: `1px solid ${colors.borderLight}` }}>
                      <td className="py-4 font-medium text-base" style={{ color: colors.navy }}>{m.name}</td>
                      <td className="py-4 text-base" style={{ color: colors.textMuted }}>{m.role}</td>
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 rounded-full h-2 w-24" style={{ background: 'rgba(119,141,169,0.2)' }}>
                            <div className="h-full rounded-full" style={{ width: `${m.perf}%`, background: `linear-gradient(90deg, ${colors.slate}, ${colors.accent})` }} />
                          </div>
                          <span className="font-semibold text-sm" style={{ color: colors.navy }}>{m.perf}%</span>
                        </div>
                      </td>
                      <td className="py-4 text-base" style={{ color: colors.textMuted }}>{m.attend}</td>
                      <td className="py-4">
                        <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ background: st.bg, color: st.color }}>{m.status}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="glass rounded-2xl p-6">
          <h3 className="text-lg font-bold mb-4" style={{ color: colors.navy }}>Team Metrics</h3>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke={chart.polarGrid} />
              <PolarAngleAxis dataKey="subject" tick={chart.axisTickSm} />
              <Tooltip {...chart.tooltip} />
              <Radar dataKey="A" stroke={colors.accent} fill={colors.accent} fillOpacity={0.35} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
        className="glass rounded-2xl p-6">
        <h3 className="text-lg font-bold mb-6" style={{ color: colors.navy }}>Pending Leave Approvals</h3>
        <div className="space-y-3">
          {pendingLeaves.length ? pendingLeaves.slice(0, 5).map(l => {
            const emp = l.employeeId;
            return (
              <div key={l._id} className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'rgba(27,38,59,0.4)' }}>
                <div>
                  <div className="font-semibold text-base" style={{ color: colors.navy }}>{emp?.firstName} {emp?.lastName}</div>
                  <div className="text-sm mt-0.5" style={{ color: colors.textSubtle }}>{l.type} · {l.days} days · {l.reason}</div>
                </div>
                <Link to="/dashboard/manager/approvals" className="text-sm font-semibold" style={{ color: colors.accent }}>Review →</Link>
              </div>
            );
          }) : (
            <p className="text-sm" style={{ color: colors.textSubtle }}>No pending leave requests</p>
          )}
        </div>
      </motion.div>
    </DashboardLayout>
  );
};

export default ManagerDashboard;
