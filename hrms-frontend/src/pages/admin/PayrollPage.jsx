import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import AlertBanner from '../../components/ui/AlertBanner';
import api from '../../utils/api';
import { initials, formatINR } from '../../utils/format';
import { select, btnSuccess, btnSm, btnDanger } from '../../utils/uiStyles';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function PayrollPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [msg, setMsg] = useState(null);

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      api.get('/payroll', { params: { month, year } }),
      api.get('/payroll/stats'),
    ])
      .then(([payRes, statsRes]) => {
        setRecords(payRes.data.data);
        setStats(statsRes.data.data);
      })
      .catch(() => setMsg({ text: 'Failed to load payroll', type: 'error' }))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [month, year]);

  const handleProcess = async () => {
    setProcessing(true);
    try {
      const { data } = await api.post('/payroll/process', { month, year });
      setMsg({ text: data.message || 'Payroll processed!', type: 'success' });
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Process failed — add employees first', type: 'error' });
    }
    setProcessing(false);
  };

  const handleMarkPaid = async (id) => {
    try {
      await api.put(`/payroll/${id}/pay`);
      setMsg({ text: 'Marked as Paid', type: 'success' });
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed', type: 'error' });
    }
  };

  const monthLabel = `${MONTHS[month - 1]} ${year}`;
  const monthOptions = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    return { month: d.getMonth() + 1, year: d.getFullYear(), label: `${MONTHS[d.getMonth()]} ${d.getFullYear()}` };
  });

  const statCards = [
    { l: 'Total Payroll', v: formatINR(stats?.total ?? 0), c: '#00d4ff' },
    { l: 'Processed', v: stats?.processed ?? '—', c: '#10b981' },
    { l: 'Pending', v: stats?.pending ?? '—', c: '#f59e0b' },
    { l: 'Period', v: monthLabel.split(' ')[0].slice(0, 3), c: '#a78bfa' },
  ];

  return (
    <DashboardLayout title="Payroll" subtitle="Monthly payroll processing">
      <AlertBanner message={msg?.text} type={msg?.type} onClose={() => setMsg(null)} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }}>
        {statCards.map(s => (
          <div key={s.l} style={{ background: '#f8f9fa', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, padding: 20 }}>
            <div style={{ fontSize: '.75rem', textTransform: 'uppercase', letterSpacing: '.06em', color: '#555555', marginBottom: 6 }}>{s.l}</div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: '2rem', fontWeight: 800, color: s.c }}>{s.v}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <select value={`${month}-${year}`} onChange={e => { const [m, y] = e.target.value.split('-'); setMonth(Number(m)); setYear(Number(y)); }} style={select}>
          {monthOptions.map(o => <option key={o.label} value={`${o.month}-${o.year}`} style={{ background: '#ffffff' }}>{o.label}</option>)}
        </select>
        <button onClick={handleProcess} disabled={processing} style={{ ...btnSuccess, opacity: processing ? 0.7 : 1 }}>
          {processing ? 'Processing...' : 'Process Payroll for All Active Employees'}
        </button>
      </div>

      {loading && <div style={{ color: '#555555', marginBottom: 12 }}>Loading...</div>}

      <div style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8f9fa', borderBottom: '1px solid rgba(27,38,59,0.1)' }}>
              {['Employee', 'Department', 'Base', 'Deductions', 'Net Pay', 'Status', 'Action'].map(h => (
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
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#10b981,#00d4ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.7rem', fontWeight: 700 }}>
                        {initials(emp?.firstName, emp?.lastName)}
                      </div>
                      <span style={{ color: '#111111', fontWeight: 500 }}>{emp?.firstName} {emp?.lastName}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#222222' }}>{emp?.department}</td>
                  <td style={{ padding: '14px 16px', color: '#222222' }}>{formatINR(r.basicSalary)}</td>
                  <td style={{ padding: '14px 16px', color: '#f43f5e' }}>-{formatINR(r.deductions)}</td>
                  <td style={{ padding: '14px 16px', color: '#10b981', fontWeight: 700 }}>{formatINR(r.netSalary)}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ padding: '4px 10px', borderRadius: 999, fontSize: '.75rem', fontWeight: 600,
                      background: r.status === 'Paid' ? 'rgba(16,185,129,0.15)' : r.status === 'Processed' ? 'rgba(0,212,255,0.15)' : 'rgba(245,158,11,0.15)',
                      color: r.status === 'Paid' ? '#10b981' : r.status === 'Processed' ? '#00d4ff' : '#f59e0b' }}>{r.status}</span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {r.status === 'Processed' && <button onClick={() => handleMarkPaid(r._id)} style={btnSm}>Mark Paid</button>}
                      {r.status === 'Paid' && <span style={{ color: '#10b981', fontSize: '.8rem' }}>Paid</span>}
                      <button onClick={async () => { if (confirm('Delete payroll record?')) { await api.delete(`/payroll/${r._id}`); fetchData(); } }} style={btnDanger}>Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!loading && records.length === 0 && (
          <div style={{ padding: 40, textAlign: 'center', color: '#666666' }}>
            No payroll yet — add employees with salaries, then click <strong style={{ color: '#10b981' }}>Process Payroll</strong>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
