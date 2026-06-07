import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/ui/StatCard';
import AppIcon from '../../components/icons/AppIcon';
import useAuthStore from '../../store/authStore';
import { colors } from '../../theme/colors';
import { initials } from '../../utils/format';

const CANDIDATES = [
  { name: 'Amit Joshi',    role: 'React Developer',     score: 94, status: 'AI Shortlisted' },
  { name: 'Neha Singh',    role: 'UX Researcher',        score: 88, status: 'Interview' },
  { name: 'Ravi Kumar',    role: 'DevOps Engineer',      score: 76, status: 'Screening' },
  { name: 'Anjali Rao',    role: 'Data Scientist',       score: 91, status: 'AI Shortlisted' },
  { name: 'Suresh Babu',   role: 'Backend Developer',    score: 65, status: 'Rejected' },
];

const STATUS_COLORS = {
  'AI Shortlisted': { bg: 'rgba(119,141,169,0.2)', color: colors.accent },
  'Interview':      { bg: 'rgba(65,90,119,0.35)', color: colors.text },
  'Screening':      { bg: 'rgba(188,108,37,0.2)', color: colors.warning },
  'Rejected':       { bg: 'rgba(155,34,38,0.2)', color: colors.danger },
};

const PIPELINE = [
  { stage: 'Applied',       count: 124 },
  { stage: 'AI Screened',   count: 89 },
  { stage: 'Shortlisted',   count: 34 },
  { stage: 'Interviewed',   count: 18 },
  { stage: 'Offer Sent',    count: 8 },
  { stage: 'Hired',         count: 5 },
];

const RecruiterDashboard = () => {
  const { user } = useAuthStore();

  return (
    <DashboardLayout title="Recruitment Hub" subtitle={`Welcome, ${user?.firstName} — HR Recruiter`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        <StatCard iconName="applications" label="Active Jobs"       value="12"  sub="3 urgent roles"       grad="navy" delay={0}   />
        <StatCard iconName="users"        label="Total Candidates"  value="124" sub="This month"            grad="slate" delay={0.1} />
        <StatCard iconName="ai"           label="AI Screened Today" value="47"  sub="89% accuracy rate"     grad="accent" delay={0.2} />
        <StatCard iconName="interview"    label="Interviews Today"  value="8"   sub="2 AI sessions"         grad="success" delay={0.3} />
      </div>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        className="glass rounded-2xl p-6 mb-8">
        <h3 className="text-lg font-bold mb-6" style={{ color: colors.navy, fontFamily: "'Playfair Display', serif" }}>Recruitment Pipeline</h3>
        <div className="space-y-3">
          {PIPELINE.map((stage, i) => (
            <div key={stage.stage} className="flex items-center gap-4">
              <div className="w-28 text-sm font-medium text-right flex-shrink-0" style={{ color: colors.textMuted }}>{stage.stage}</div>
              <div className="flex-1 rounded-full h-8 overflow-hidden" style={{ background: 'rgba(65,90,119,0.3)' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(stage.count / 124) * 100}%` }}
                  transition={{ delay: 0.5 + i * 0.08, duration: 0.6 }}
                  className="h-full rounded-full flex items-center justify-end pr-3"
                  style={{ background: `linear-gradient(90deg, ${colors.slate}, ${colors.accent})` }}
                >
                  <span className="text-sm font-bold" style={{ color: colors.white }}>{stage.count}</span>
                </motion.div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold" style={{ color: colors.navy }}>AI Screened Candidates</h3>
            <span className="text-xs px-3 py-1 rounded-full font-semibold" style={{ background: colors.surface, color: colors.accent, border: `1px solid ${colors.border}` }}>Live</span>
          </div>
          <div className="space-y-3">
            {CANDIDATES.map((c) => {
              const st = STATUS_COLORS[c.status] || STATUS_COLORS.Screening;
              return (
                <div key={c.name} className="flex items-center gap-4 p-4 rounded-xl transition-colors" style={{ background: 'rgba(27,38,59,0.4)' }}>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: colors.slate, color: colors.white }}>
                    {initials(c.name.split(' ')[0], c.name.split(' ')[1])}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-base truncate" style={{ color: colors.navy }}>{c.name}</div>
                    <div className="text-sm" style={{ color: colors.textSubtle }}>{c.role}</div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-right">
                      <div className="font-bold text-base" style={{ color: colors.navy }}>{c.score}%</div>
                      <div className="text-xs" style={{ color: colors.textSubtle }}>AI Score</div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ background: st.bg, color: st.color }}>{c.status}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="glass rounded-2xl p-6" style={{ borderColor: colors.border }}>
          <h3 className="text-lg font-bold mb-6" style={{ color: colors.navy }}>AI Interview</h3>
          <div className="rounded-2xl p-8 text-center" style={{ background: 'rgba(65,90,119,0.25)', border: `1px solid ${colors.border}` }}>
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg" style={{ background: colors.slate }}>
              <AppIcon name="interview" size={36} color={colors.navy} />
            </div>
            <h4 className="text-xl font-bold mb-2" style={{ color: colors.navy, fontFamily: "'Playfair Display', serif" }}>Hirenex AI Interviewer</h4>
            <p className="text-base mb-6" style={{ color: colors.textMuted }}>Run Gemini-powered technical interviews with automated scoring and recommendations.</p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Link
                to="/dashboard/recruiter/ai-interview"
                className="inline-flex items-center gap-2 font-bold px-6 py-3 rounded-xl text-base transition-all active:scale-95 no-underline"
                style={{ background: colors.slate, color: colors.white }}
              >
                <AppIcon name="interview" size={18} color={colors.white} />
                Start Session
              </Link>
              <Link
                to="/dashboard/recruiter/ai-interview"
                className="font-semibold px-6 py-3 rounded-xl text-base transition-all no-underline"
                style={{ border: `1px solid ${colors.border}`, color: colors.textMuted }}
              >
                View History
              </Link>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {[{ label: 'Sessions Today', value: '6' }, { label: 'Avg Score', value: '82%' }, { label: 'Time Saved', value: '4.2h' }].map(s => (
              <div key={s.label} className="rounded-xl p-4 text-center" style={{ background: 'rgba(27,38,59,0.4)' }}>
                <div className="text-2xl font-black" style={{ color: colors.accent }}>{s.value}</div>
                <div className="text-xs mt-1" style={{ color: colors.textSubtle }}>{s.label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default RecruiterDashboard;
