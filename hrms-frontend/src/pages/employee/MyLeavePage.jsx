import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Modal from '../../components/ui/Modal';
import AlertBanner from '../../components/ui/AlertBanner';
import api from '../../utils/api';
import { formatDate } from '../../utils/format';
import { input, select, label, btnPrimary, btnGhost, btnDanger } from '../../utils/uiStyles';

const STATUS_STYLE = {
  Pending: { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b' },
  'Manager Approved': { bg: 'rgba(0,212,255,0.12)', color: '#00d4ff' },
  Approved: { bg: 'rgba(16,185,129,0.15)', color: '#10b981' },
  Rejected: { bg: 'rgba(244,63,94,0.15)', color: '#f43f5e' },
};

export default function MyLeavePage() {
  const [profile, setProfile] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [msg, setMsg] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ type: 'Annual', startDate: '', endDate: '', reason: '' });

  const fetchData = useCallback(() => {
    setLoading(true);
    api.get('/leaves/me')
      .then(r => {
        setProfile(r.data.data.employee);
        setLeaves(r.data.data.leaves);
      })
      .catch(err => setMsg({ text: err.response?.data?.message || 'Failed to load', type: 'error' }))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleApply = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/leaves', form);
      setMsg({ text: 'Leave submitted — your manager will review first, then HR will finalize.', type: 'success' });
      setShowModal(false);
      setForm({ type: 'Annual', startDate: '', endDate: '', reason: '' });
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed to apply', type: 'error' });
    }
    setSaving(false);
  };

  const cancelLeave = async (id) => {
    if (!confirm('Cancel this pending leave request?')) return;
    try {
      await api.delete(`/leaves/${id}`);
      setMsg({ text: 'Leave request cancelled', type: 'success' });
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed', type: 'error' });
    }
  };

  return (
    <DashboardLayout
      title="My Leave"
      subtitle={profile ? `${profile.designation} · ${profile.department}` : 'Apply and track your leave requests'}
    >
      <AlertBanner message={msg?.text} type={msg?.type} onClose={() => setMsg(null)} />

      <div style={{
        background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.2)',
        borderRadius: 12, padding: '14px 18px', marginBottom: 20, fontSize: '.85rem', color: '#222222',
      }}>
        <strong style={{ color: '#00d4ff' }}>Real HR flow:</strong> You apply → Manager approves → HR finalizes → Status becomes Approved.
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <button onClick={() => setShowModal(true)} style={btnPrimary}>+ Apply for Leave</button>
        <Link to="/dashboard/employee" style={{ ...btnGhost, textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>← Dashboard</Link>
      </div>

      {loading && <div style={{ color: '#555555' }}>Loading...</div>}

      <div style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8f9fa' }}>
              {['Type', 'From', 'To', 'Days', 'Reason', 'Status', 'Actions'].map(h => (
                <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: '.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#444444' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {leaves.map(l => (
              <tr key={l._id} style={{ borderBottom: '1px solid rgba(27,38,59,0.08)' }}>
                <td style={{ padding: '14px 16px', color: '#111111' }}>{l.type}</td>
                <td style={{ padding: '14px 16px', color: '#222222', fontSize: '.85rem' }}>{formatDate(l.startDate)}</td>
                <td style={{ padding: '14px 16px', color: '#222222', fontSize: '.85rem' }}>{formatDate(l.endDate)}</td>
                <td style={{ padding: '14px 16px', fontWeight: 600 }}>{l.days}</td>
                <td style={{ padding: '14px 16px', color: '#333333', fontSize: '.85rem', maxWidth: 200 }}>{l.reason}</td>
                <td style={{ padding: '14px 16px' }}>
                  <span style={{ padding: '4px 10px', borderRadius: 999, fontSize: '.75rem', fontWeight: 600, background: STATUS_STYLE[l.status]?.bg, color: STATUS_STYLE[l.status]?.color }}>{l.status}</span>
                </td>
                <td style={{ padding: '14px 16px' }}>
                  {l.status === 'Pending' && (
                    <button onClick={() => cancelLeave(l._id)} style={btnDanger}>Cancel</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && !leaves.length && (
          <div style={{ padding: 40, textAlign: 'center', color: '#666666' }}>No leave requests yet</div>
        )}
      </div>

      <Modal open={showModal} title="Apply for Leave" onClose={() => setShowModal(false)}>
        <form onSubmit={handleApply} style={{ display: 'grid', gap: 14 }}>
          <div>
            <label style={label}>Leave Type</label>
            <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} style={select}>
              {['Annual', 'Sick', 'Casual', 'Maternity', 'Paternity', 'Other'].map(t => <option key={t} value={t} style={{ background: '#ffffff' }}>{t}</option>)}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={label}>Start Date</label>
              <input required type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} style={input} />
            </div>
            <div>
              <label style={label}>End Date</label>
              <input required type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} style={input} />
            </div>
          </div>
          <div>
            <label style={label}>Reason</label>
            <textarea required value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} rows={3} style={{ ...input, resize: 'vertical' }} />
          </div>
          <button type="submit" disabled={saving} style={btnPrimary}>{saving ? 'Submitting...' : 'Submit to Manager'}</button>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
