import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Modal from '../../components/ui/Modal';
import AlertBanner from '../../components/ui/AlertBanner';
import api from '../../utils/api';
import { initials } from '../../utils/format';
import { input, select, label, btnPrimary, btnGhost, btnDanger } from '../../utils/uiStyles';
import useAppTheme from '../../hooks/useAppTheme';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const RATING_STYLE = {
  Excellent: { bg: 'rgba(16,185,129,0.15)', color: '#10b981' },
  Good:      { bg: 'rgba(0,212,255,0.15)', color: '#00d4ff' },
  Average:   { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b' },
  Poor:      { bg: 'rgba(244,63,94,0.15)', color: '#f43f5e' },
};

const SCORE_KEYS = ['productivity', 'quality', 'teamwork', 'innovation', 'attendance'];

export default function PerformancePage() {
  const { colors, chart } = useAppTheme();
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const [form, setForm] = useState({
    employeeId: '', period: 'Q1-2025', feedback: '', kpiStatus: 'Met',
    scores: { productivity: 80, quality: 80, teamwork: 80, innovation: 80, attendance: 80 },
  });

  const fetchData = useCallback(() => {
    setLoading(true);
    Promise.all([
      api.get('/performance'),
      api.get('/performance/stats'),
      api.get('/employees'),
    ])
      .then(([perfRes, statsRes, empRes]) => {
        setRecords(perfRes.data.data);
        setStats(statsRes.data.data);
        setEmployees(empRes.data.data.filter(e => e.status === 'Active'));
      })
      .catch(() => setMsg({ text: 'Failed to load', type: 'error' }))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.employeeId) { setMsg({ text: 'Select an employee', type: 'error' }); return; }
    setSaving(true);
    try {
      await api.post('/performance', { ...form, reviewerId: form.employeeId });
      setMsg({ text: 'Performance review saved!', type: 'success' });
      setShowModal(false);
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed to save review', type: 'error' });
    }
    setSaving(false);
  };

  const avgScores = records.length ? records.reduce((acc, r) => {
    if (r.scores) Object.entries(r.scores).forEach(([k, v]) => { acc[k] = (acc[k] || 0) + v; });
    return acc;
  }, {}) : {};

  const radarData = Object.keys(avgScores).length
    ? Object.entries(avgScores).map(([k, v]) => ({ subject: k.charAt(0).toUpperCase() + k.slice(1), A: Math.round(v / records.length) }))
    : [];

  const deptMap = {};
  records.forEach(r => {
    const dept = r.employeeId?.department;
    if (!dept) return;
    if (!deptMap[dept]) deptMap[dept] = { total: 0, count: 0 };
    deptMap[dept].total += r.overallScore;
    deptMap[dept].count += 1;
  });
  const barData = Object.entries(deptMap).map(([dept, { total, count }]) => ({ dept: dept.slice(0, 6), score: Math.round(total / count) }));

  const statCards = [
    { l: 'Avg Score', v: stats?.avgScore ? `${stats.avgScore}%` : '—', c: '#00d4ff' },
    { l: 'Top Performers', v: stats?.topPerformers ?? '—', c: '#10b981' },
    { l: 'Reviews Pending', v: stats?.reviewsPending ?? '—', c: '#f59e0b' },
    { l: 'Total Reviews', v: records.length || '—', c: '#a78bfa' },
  ];

  return (
    <DashboardLayout title="Performance" subtitle="Employee performance reviews">
      <AlertBanner message={msg?.text} type={msg?.type} onClose={() => setMsg(null)} />

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <button onClick={() => setShowModal(true)} style={btnPrimary}>+ Add Review</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }}>
        {statCards.map(s => (
          <div key={s.l} style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 16, padding: 20 }}>
            <div style={{ fontSize: '.75rem', textTransform: 'uppercase', letterSpacing: '.06em', color: colors.textSubtle, marginBottom: 6 }}>{s.l}</div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: '2rem', fontWeight: 800, color: s.c }}>{s.v}</div>
          </div>
        ))}
      </div>

      {records.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
          <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 16, padding: 24 }}>
            <h3 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: colors.text, marginBottom: 16 }}>Team Radar</h3>
            {radarData.length > 0 && (
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke={chart.polarGrid} />
                  <PolarAngleAxis dataKey="subject" tick={chart.axisTickSm} />
                  <Tooltip {...chart.tooltip} />
                  <Radar dataKey="A" stroke={colors.accent} fill={colors.accent} fillOpacity={0.35} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            )}
          </div>
          <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 16, padding: 24 }}>
            <h3 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: colors.text, marginBottom: 16 }}>Score by Department</h3>
            {barData.length > 0 && (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={barData} barSize={28}>
                  <CartesianGrid stroke={chart.cartesianGrid} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="dept" stroke={chart.axisStroke} tick={chart.axisTickSm} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke={chart.axisStroke} tick={chart.axisTickSm} axisLine={false} tickLine={false} />
                  <Tooltip {...chart.tooltip} />
                  <Bar dataKey="score" fill={colors.accent} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      )}

      <div style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8f9fa', borderBottom: '1px solid rgba(27,38,59,0.1)' }}>
              {['Employee', 'Period', 'Score', 'KPI', 'Rating', 'Actions'].map(h => (
                <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: '.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', color: '#444444' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {records.map(r => {
              const emp = r.employeeId;
              return (
                <tr key={r._id} style={{ borderBottom: '1px solid rgba(27,38,59,0.08)' }}>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#7c3aed,#a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.7rem', fontWeight: 700 }}>
                        {initials(emp?.firstName, emp?.lastName)}
                      </div>
                      <span style={{ color: '#111111', fontWeight: 500 }}>{emp?.firstName} {emp?.lastName}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#222222' }}>{r.period}</td>
                  <td style={{ padding: '14px 16px', color: '#111111', fontWeight: 700 }}>{r.overallScore}%</td>
                  <td style={{ padding: '14px 16px', color: '#222222' }}>{r.kpiStatus || '—'}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ padding: '4px 10px', borderRadius: 999, fontSize: '.75rem', fontWeight: 600, background: RATING_STYLE[r.rating]?.bg, color: RATING_STYLE[r.rating]?.color }}>{r.rating}</span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <button onClick={async () => { if (confirm('Delete this review?')) { await api.delete(`/performance/${r._id}`); fetchData(); } }} style={btnDanger}>Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!loading && records.length === 0 && (
          <div style={{ padding: 40, textAlign: 'center', color: '#666666' }}>
            No reviews — click <strong style={{ color: '#00d4ff' }}>+ Add Review</strong>
          </div>
        )}
      </div>

      <Modal open={showModal} title="Add Performance Review" onClose={() => setShowModal(false)} wide>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={label}>Employee</label>
              <select required value={form.employeeId} onChange={e => setForm(f => ({ ...f, employeeId: e.target.value }))} style={select}>
                <option value="">Select...</option>
                {employees.map(e => <option key={e._id} value={e._id} style={{ background: '#ffffff' }}>{e.firstName} {e.lastName}</option>)}
              </select>
            </div>
            <div>
              <label style={label}>Period</label>
              <input value={form.period} onChange={e => setForm(f => ({ ...f, period: e.target.value }))} style={input} placeholder="Q1-2025" />
            </div>
            <div>
              <label style={label}>KPI Status</label>
              <select value={form.kpiStatus} onChange={e => setForm(f => ({ ...f, kpiStatus: e.target.value }))} style={select}>
                {['Exceeded', 'Met', 'Partial', 'Not Met'].map(s => <option key={s} value={s} style={{ background: '#ffffff' }}>{s}</option>)}
              </select>
            </div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={label}>Scores (0–100)</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 10 }}>
              {SCORE_KEYS.map(k => (
                <div key={k}>
                  <div style={{ fontSize: '.7rem', color: '#555555', marginBottom: 4, textTransform: 'capitalize' }}>{k}</div>
                  <input type="number" min={0} max={100} value={form.scores[k]}
                    onChange={e => setForm(f => ({ ...f, scores: { ...f.scores, [k]: Number(e.target.value) } }))}
                    style={input} />
                </div>
              ))}
            </div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={label}>Feedback</label>
            <textarea value={form.feedback} onChange={e => setForm(f => ({ ...f, feedback: e.target.value }))}
              rows={3} style={{ ...input, resize: 'vertical' }} placeholder="Manager comments..." />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" disabled={saving} style={{ ...btnPrimary, opacity: saving ? 0.7 : 1 }}>{saving ? 'Saving...' : 'Save Review'}</button>
            <button type="button" onClick={() => setShowModal(false)} style={btnGhost}>Cancel</button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
