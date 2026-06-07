import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import AlertBanner from '../../components/ui/AlertBanner';
import api from '../../utils/api';
import { btnDanger } from '../../utils/uiStyles';

export default function SessionsAdminPage() {
  const [users, setUsers] = useState([]);
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/users')
      .then(r => setUsers(r.data.data.filter(u => u.hasActiveSession)))
      .catch(err => setMsg({ text: err.response?.data?.message || 'Failed to load sessions', type: 'error' }))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const revoke = async (id) => {
    if (!confirm('Revoke this session? User will be logged out on their next action.')) return;
    try {
      const { data } = await api.post(`/users/${id}/revoke-session`);
      setMsg({ text: data.message, type: 'success' });
      load();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed to revoke session', type: 'error' });
    }
  };

  return (
    <DashboardLayout title="Active Sessions" subtitle="Users currently logged in">
      <AlertBanner message={msg?.text} type={msg?.type} onClose={() => setMsg(null)} />
      <p style={{ color: '#333333', marginBottom: 20 }}>
        Revoking clears the server session — the user is forced to log in again immediately.
      </p>
      {loading && <p style={{ color: '#555555' }}>Loading...</p>}
      {!loading && users.length === 0 ? (
        <p style={{ color: '#555555' }}>No active sessions right now.</p>
      ) : (
        <div style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f9fa' }}>
                {['User', 'Email', 'Role', 'Last Login', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '.75rem', color: '#444444', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} style={{ borderBottom: '1px solid rgba(27,38,59,0.08)' }}>
                  <td style={{ padding: '12px 16px', color: '#111111' }}>{u.firstName} {u.lastName}</td>
                  <td style={{ padding: '12px 16px', color: '#333333', fontSize: '.85rem' }}>{u.email}</td>
                  <td style={{ padding: '12px 16px', color: '#222222' }}>{u.role}</td>
                  <td style={{ padding: '12px 16px', color: '#333333', fontSize: '.85rem' }}>
                    {u.lastLogin ? new Date(u.lastLogin).toLocaleString() : '—'}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <button onClick={() => revoke(u._id)} style={btnDanger}>Revoke Session</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
}
