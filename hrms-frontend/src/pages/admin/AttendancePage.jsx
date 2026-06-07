import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import AlertBanner from '../../components/ui/AlertBanner';
import api from '../../utils/api';
import { initials, formatTime, formatHours } from '../../utils/format';
import { select, btnPrimary, btnSuccess, btnGhost, btnDanger } from '../../utils/uiStyles';

const STATUS_STYLE = {
  Present:    { bg: 'rgba(16,185,129,0.15)', color: '#10b981' },
  Late:       { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b' },
  Absent:     { bg: 'rgba(244,63,94,0.15)', color: '#f43f5e' },
  'On Leave': { bg: 'rgba(167,139,250,0.15)', color: '#a78bfa' },
};

export default function AttendancePage() {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState('');
  const [msg, setMsg] = useState(null);
  const [acting, setActing] = useState(false);

  const fetchData = useCallback(() => {
    setLoading(true);
    Promise.all([
      api.get('/attendance'),
      api.get('/attendance/stats'),
      api.get('/employees', { params: { status: 'Active' } }),
    ])
      .then(([attRes, statsRes, empRes]) => {
        setRecords(attRes.data.data);
        setStats(statsRes.data.data);
        setEmployees(empRes.data.data.filter(e => e.status === 'Active'));
      })
      .catch(() => setMsg({ text: 'Failed to load attendance', type: 'error' }))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const doAction = async (action) => {
    if (!selectedId) { setMsg({ text: 'Select an employee first', type: 'error' }); return; }
    setActing(true);
    try {
      await api.post(`/attendance/${action}`, { employeeId: selectedId });
      setMsg({ text: `Check-${action === 'checkin' ? 'in' : 'out'} successful!`, type: 'success' });
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || `Check-${action} failed`, type: 'error' });
    }
    setActing(false);
  };

  const statCards = [
    { l: 'Present', v: stats?.present ?? '—', c: '#10b981' },
    { l: 'Absent', v: stats?.absent ?? '—', c: '#f43f5e' },
    { l: 'Late', v: stats?.late ?? '—', c: '#f59e0b' },
    { l: 'On Leave', v: stats?.onLeave ?? '—', c: '#a78bfa' },
  ];

  return (
    <DashboardLayout title="Attendance" subtitle="Daily attendance tracking">
      <AlertBanner message={msg?.text} type={msg?.type} onClose={() => setMsg(null)} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }}>
        {statCards.map(s => (
          <div key={s.l} style={{ background: '#f8f9fa', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, padding: 20 }}>
            <div style={{ fontSize: '.75rem', textTransform: 'uppercase', letterSpacing: '.06em', color: '#555555', marginBottom: 6 }}>{s.l}</div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: '2rem', fontWeight: 800, color: s.c }}>{s.v}</div>
          </div>
        ))}
      </div>

      {/* Action bar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center', padding: 16, background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 12 }}>
        <select value={selectedId} onChange={e => setSelectedId(e.target.value)} style={{ ...select, minWidth: 220 }}>
          <option value="">Select employee...</option>
          {employees.map(e => (
            <option key={e._id} value={e._id} style={{ background: '#ffffff' }}>
              {e.firstName} {e.lastName} ({e.employeeId})
            </option>
          ))}
        </select>
        <button onClick={() => doAction('checkin')} disabled={acting} style={btnPrimary}>Check In</button>
        <button onClick={() => doAction('checkout')} disabled={acting} style={btnSuccess}>Check Out</button>
        <button onClick={fetchData} style={btnGhost}>Refresh</button>
      </div>

      {loading && <div style={{ color: '#555555', marginBottom: 12 }}>Loading...</div>}

      <div style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8f9fa', borderBottom: '1px solid rgba(27,38,59,0.1)' }}>
              {['Employee', 'Check In', 'Check Out', 'Hours', 'Status', 'Actions'].map(h => (
                <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: '.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', color: '#444444' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {records.map(r => {
              const emp = r.employeeId;
              return (
                <tr key={r._id} style={{ borderBottom: '1px solid rgba(27,38,59,0.08)' }}>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#10b981,#00d4ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.7rem', fontWeight: 700 }}>
                        {initials(emp?.firstName, emp?.lastName)}
                      </div>
                      <span style={{ color: '#111111', fontWeight: 500 }}>{emp?.firstName} {emp?.lastName}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 20px', color: '#222222' }}>{formatTime(r.checkIn)}</td>
                  <td style={{ padding: '14px 20px', color: '#222222' }}>{formatTime(r.checkOut)}</td>
                  <td style={{ padding: '14px 20px', color: '#111111', fontWeight: 600 }}>{formatHours(r.hoursWorked)}</td>
                  <td style={{ padding: '14px 20px' }}>
                    <span style={{ padding: '4px 10px', borderRadius: 999, fontSize: '.75rem', fontWeight: 600, background: STATUS_STYLE[r.status]?.bg, color: STATUS_STYLE[r.status]?.color }}>{r.status}</span>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <button onClick={async () => { if (confirm('Delete this record?')) { await api.delete(`/attendance/${r._id}`); fetchData(); } }} style={btnDanger}>Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!loading && records.length === 0 && (
          <div style={{ padding: 40, textAlign: 'center', color: '#666666' }}>
            No records today — select an employee above and click <strong style={{ color: '#00d4ff' }}>Check In</strong>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
