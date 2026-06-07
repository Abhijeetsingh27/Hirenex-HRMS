import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import AlertBanner from '../../components/ui/AlertBanner';
import AppIcon from '../../components/icons/AppIcon';
import api from '../../utils/api';
import { fonts } from '../../theme/colors';
import useAppTheme from '../../hooks/useAppTheme';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const REPORT_DEFS = [
  { key: 'headcount',   iconName: 'employees',   title: 'Headcount Report',       desc: 'Total employees by dept, role and location',     colorKey: 'accent',  bg: 'rgba(119,141,169,0.15)' },
  { key: 'payroll',     iconName: 'payroll',      title: 'Payroll Summary',         desc: 'Monthly payroll breakdown with tax deductions',  colorKey: 'success', bg: 'rgba(45,106,79,0.15)'   },
  { key: 'attendance',  iconName: 'attendance',   title: 'Attendance Report',       desc: 'Daily, weekly and monthly attendance analysis',  colorKey: 'warning', bg: 'rgba(188,108,37,0.15)'  },
  { key: 'performance', iconName: 'performance',  title: 'Performance Report',      desc: 'KPI scores, ratings and review summaries',       colorKey: 'text',    bg: 'rgba(65,90,119,0.25)'   },
  { key: 'attrition',   iconName: 'alert',        title: 'Attrition Report',        desc: 'Employee exit trends and retention analysis',    colorKey: 'danger',  bg: 'rgba(155,34,38,0.12)'   },
  { key: 'recruitment', iconName: 'recruitment',  title: 'Recruitment Analytics',   desc: 'Hiring funnel, time-to-hire and AI scores',      colorKey: 'accent',  bg: 'rgba(119,141,169,0.15)' },
];

export default function ReportsPage() {
  const { colors, chart } = useAppTheme();
  const [chartData, setChartData] = useState([]);
  const [msg, setMsg] = useState(null);
  const [downloading, setDownloading] = useState(null);

  const REPORTS = REPORT_DEFS.map(r => ({ ...r, color: colors[r.colorKey] }));

  useEffect(() => {
    api.get('/reports/summary')
      .then(r => setChartData(r.data.data?.hireTrend || []))
      .catch(() => {});
  }, []);

  const downloadReport = async (key, title) => {
    setDownloading(key);
    try {
      const res = await api.get(`/reports/${key}`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${key}-report.csv`;
      a.click();
      URL.revokeObjectURL(url);
      setMsg({ text: `${title} downloaded as CSV`, type: 'success' });
    } catch (err) {
      setMsg({ text: err.response?.data?.message || `Failed to download ${title}`, type: 'error' });
    }
    setDownloading(null);
  };

  return (
    <DashboardLayout title="Reports" subtitle="Analytics and CSV exports">
      <AlertBanner message={msg?.text} type={msg?.type} onClose={() => setMsg(null)} />

      <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 16, padding: 24, marginBottom: 24 }}>
        <h3 style={{ fontFamily: fonts.heading, fontWeight: 700, color: colors.text, marginBottom: 16 }}>Hiring Trend (last 6 months)</h3>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="hiresG" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={colors.accent} stopOpacity={0.4}/><stop offset="95%" stopColor={colors.accent} stopOpacity={0}/></linearGradient>
            </defs>
            <CartesianGrid stroke={chart.cartesianGrid} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" stroke={chart.axisStroke} tick={chart.axisTick} axisLine={false} tickLine={false} />
            <YAxis stroke={chart.axisStroke} tick={chart.axisTickSm} axisLine={false} tickLine={false} />
            <Tooltip {...chart.tooltip} />
            <Area type="monotone" dataKey="hires" stroke={colors.accent} strokeWidth={2} fill="url(#hiresG)" dot={{ fill: colors.accent, r: 3 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {REPORTS.map(r => (
          <div key={r.key} style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 16, padding: 24 }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: r.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
              <AppIcon name={r.iconName} size={22} color={r.color} />
            </div>
            <h3 style={{ fontFamily: fonts.heading, fontWeight: 700, color: colors.text, marginBottom: 6, fontSize: '1rem' }}>{r.title}</h3>
            <p style={{ fontSize: '.85rem', color: colors.textMuted, lineHeight: 1.5, marginBottom: 16 }}>{r.desc}</p>
            <button
              onClick={() => downloadReport(r.key, r.title)}
              disabled={downloading === r.key}
              style={{ background: r.bg, border: `1px solid ${r.color}44`, color: r.color, borderRadius: 8, padding: '8px 16px', fontSize: '.8rem', fontWeight: 600, cursor: 'pointer', width: '100%', opacity: downloading === r.key ? 0.6 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
            >
              <AppIcon name="download" size={14} color={r.color} />
              {downloading === r.key ? 'Downloading...' : 'Download Report (CSV)'}
            </button>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
