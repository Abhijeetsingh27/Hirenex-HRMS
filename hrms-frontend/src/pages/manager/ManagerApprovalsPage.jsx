import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import AlertBanner from '../../components/ui/AlertBanner';
import api from '../../utils/api';
import { initials, formatDate } from '../../utils/format';
import { btnSuccess, btnDanger } from '../../utils/uiStyles';

const STATUS_STYLE = {
  Pending: { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b' },
  'Manager Approved': { bg: 'rgba(0,212,255,0.12)', color: '#00d4ff' },
  Approved: { bg: 'rgba(16,185,129,0.15)', color: '#10b981' },
  Rejected: { bg: 'rgba(244,63,94,0.15)', color: '#f43f5e' },
};

export default function ManagerApprovalsPage() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);
  const [filter, setFilter] = useState('Pending');

  const fetchData = useCallback(() => {
    setLoading(true);
    api.get('/leaves', { params: filter !== 'All' ? { status: filter } : {} })
      .then(r => setLeaves(r.data.data))
      .catch(err => setMsg({ text: err.response?.data?.message || 'Failed to load', type: 'error' }))
      .finally(() => setLoading(false));
  }, [filter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const managerApprove = async (id) => {
    try {
      const { data } = await api.put(`/leaves/${id}/manager-approve`);
      setMsg({ text: data.message, type: 'success' });
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed', type: 'error' });
    }
  };

  const reject = async (id) => {
    if (!confirm('Reject this leave request?')) return;
    try {
      await api.put(`/leaves/${id}/reject`);
      setMsg({ text: 'Leave rejected', type: 'success' });
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed', type: 'error' });
    }
  };

  const pending = leaves.filter(l => l.status === 'Pending');

  return (
    <DashboardLayout title="Team Leave Approvals" subtitle="Step 1 — Manager review before HR finalizes">
      <AlertBanner message={msg?.text} type={msg?.type} onClose={() => setMsg(null)} />

      <div style={{
        background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)',
        borderRadius: 12, padding: '14px 18px', marginBottom: 20, fontSize: '.85rem', color: '#222222',
      }}>
        As <strong style={{ color: '#a78bfa' }}>Senior Manager</strong>, approve or reject team leave here. After you approve, HR (<code>hr@hirenex.com</code>) finalizes under Leaves.
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 20 }}>
        {[
          { l: 'Pending Your Action', v: pending.length, c: '#f59e0b' },
          { l: 'Forwarded to HR', v: leaves.filter(l => l.status === 'Manager Approved').length, c: '#00d4ff' },
          { l: 'Approved (Final)', v: leaves.filter(l => l.status === 'Approved').length, c: '#10b981' },
        ].map(s => (
          <div key={s.l} style={{ background: '#f8f9fa', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, padding: 20 }}>
            <div style={{ fontSize: '.75rem', color: '#555555', marginBottom: 6 }}>{s.l}</div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: '2rem', fontWeight: 800, color: s.c }}>{s.v}</div>
          </div>
        ))}
      </div>

      <select value={filter} onChange={e => setFilter(e.target.value)} style={{ marginBottom: 16, padding: '8px 12px', borderRadius: 8, background: '#ffffff', color: '#111111', border: '1px solid rgba(27,38,59,0.15)' }}>
        {['Pending', 'Manager Approved', 'Approved', 'Rejected', 'All'].map(f => <option key={f} value={f}>{f}</option>)}
      </select>

      {loading && <div style={{ color: '#555555' }}>Loading...</div>}

      <div style={{ display: 'grid', gap: 12 }}>
        {leaves.map(l => {
          const emp = l.employeeId;
          return (
            <div key={l._id} style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, padding: 20, display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg,#7c3aed,#00d4ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.7rem', fontWeight: 700 }}>
                  {initials(emp?.firstName, emp?.lastName)}
                </div>
                <div>
                  <div style={{ color: '#111111', fontWeight: 600 }}>{emp?.firstName} {emp?.lastName}</div>
                  <div style={{ color: '#444444', fontSize: '.8rem' }}>{l.type} · {l.days} day(s) · {formatDate(l.startDate)} → {formatDate(l.endDate)}</div>
                  <div style={{ color: '#333333', fontSize: '.8rem', marginTop: 4 }}>{l.reason}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ padding: '4px 12px', borderRadius: 999, fontSize: '.75rem', fontWeight: 600, background: STATUS_STYLE[l.status]?.bg, color: STATUS_STYLE[l.status]?.color }}>{l.status}</span>
                {l.status === 'Pending' && (
                  <>
                    <button onClick={() => managerApprove(l._id)} style={{ ...btnSuccess, padding: '8px 16px' }}>Approve → HR</button>
                    <button onClick={() => reject(l._id)} style={btnDanger}>Reject</button>
                  </>
                )}
              </div>
            </div>
          );
        })}
        {!loading && !leaves.length && (
          <div style={{ padding: 40, textAlign: 'center', color: '#666666' }}>No leave requests in this filter</div>
        )}
      </div>
    </DashboardLayout>
  );
}
