import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Modal from '../../components/ui/Modal';
import AlertBanner from '../../components/ui/AlertBanner';
import useAuthStore from '../../store/authStore';
import api from '../../utils/api';
import { input, select, label, btnPrimary, btnGhost, btnDanger } from '../../utils/uiStyles';

const ROLE_LABELS = {
  management_admin: 'Management Admin',
  senior_manager: 'Senior Manager',
  hr_recruiter: 'HR Recruiter',
  employee: 'Employee',
};

const DEFAULT_PASSWORD = 'Hirenex@2024';

export default function UsersAdminPage() {
  const { user } = useAuthStore();
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState(null);
  const [msg, setMsg] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', role: 'hr_recruiter', department: '', designation: '' });
  const [newPassword, setNewPassword] = useState(DEFAULT_PASSWORD);
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/users')
    .then(r => { setUsers(r.data.data); setMeta(r.data.meta); })
    .catch(err => setMsg({ text: err.response?.data?.message || 'Failed to load users', type: 'error' }));

  useEffect(() => { load(); }, []);

  const saveCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/auth/register', form);
      setMsg({ text: 'User created', type: 'success' });
      setShowModal(false);
      setForm({ firstName: '', lastName: '', email: '', password: '', role: 'hr_recruiter', department: '', designation: '' });
      load();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed', type: 'error' });
    }
    setSaving(false);
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/users/${editUser._id}`, {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        role: form.role,
        roles: [form.role],
        department: form.department,
        designation: form.designation,
      });
      setMsg({ text: 'User updated', type: 'success' });
      setEditUser(null);
      load();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed', type: 'error' });
    }
    setSaving(false);
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post(`/users/${resetTarget._id}/reset-password`, { password: newPassword });
      setMsg({ text: data.message, type: 'success' });
      setResetTarget(null);
      setNewPassword(DEFAULT_PASSWORD);
      load();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Password reset failed', type: 'error' });
    }
    setSaving(false);
  };

  const resetAllPasswords = async () => {
    if (!confirm(`Reset ALL staff passwords to "${DEFAULT_PASSWORD}"? Everyone will be logged out.`)) return;
    try {
      const { data } = await api.post('/users/reset-all-passwords', { password: DEFAULT_PASSWORD });
      setMsg({ text: data.message, type: 'success' });
      load();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Bulk reset failed', type: 'error' });
    }
  };

  const revokeSession = async (id) => {
    try {
      const { data } = await api.post(`/users/${id}/revoke-session`);
      setMsg({ text: data.message, type: 'success' });
      load();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed to revoke session', type: 'error' });
    }
  };

  const myId = user?.id || user?._id;

  return (
    <DashboardLayout title="Users" subtitle="Platform login accounts — roles and access control">
      <AlertBanner message={msg?.text} type={msg?.type} onClose={() => setMsg(null)} />
      <div style={{
        background: '#F4F5F7', border: '1px solid rgba(27,38,59,0.12)',
        borderRadius: 12, padding: '14px 18px', marginBottom: 20, fontSize: '.85rem', color: '#415A77', lineHeight: 1.6,
      }}>
        <strong style={{ color: '#1B263B' }}>Four roles + test account</strong><br />
        System roles: Management Admin, Senior Manager, HR Recruiter, Employee. Access = features assigned on <strong>Roles</strong> page.<br />
        <strong>Super Admin is not a role</strong> — <code>admin@hirenex.com</code> is a test account with all four roles for full-app testing.<br />
        Use <code>manager@</code>, <code>hr@</code>, <code>employee@</code> to test each role separately.<br />
        <strong>Add User</strong> = login + role. <strong>Add Employee</strong> = HR record + login. <strong>Applicant</strong> is not an employee.<br />
        <strong>Reset Password</strong> logs the user out. <strong>Reset All Test Passwords</strong> restores demo accounts to <code>{DEFAULT_PASSWORD}</code>.
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <p style={{ color: '#333333', margin: 0 }}>
          {meta ? `${meta.total} users · ${meta.activeSessions} active sessions` : ''}
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button onClick={resetAllPasswords} style={btnGhost}>Reset All Test Passwords</button>
          <button onClick={() => setShowModal(true)} style={btnPrimary}>+ Create User</button>
        </div>
      </div>
      <div style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
          <thead>
            <tr style={{ background: '#f8f9fa' }}>
              {['Name', 'Email', 'Role', 'Session', 'Status', 'Actions'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '.75rem', color: '#444444', textTransform: 'uppercase' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u._id} style={{ borderBottom: '1px solid rgba(27,38,59,0.08)' }}>
                <td style={{ padding: '12px 16px', color: '#111111' }}>{u.firstName} {u.lastName}</td>
                <td style={{ padding: '12px 16px', color: '#333333', fontSize: '.85rem' }}>{u.email}</td>
                <td style={{ padding: '12px 16px', color: '#222222' }}>{ROLE_LABELS[u.role] || u.role}</td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{ padding: '3px 10px', borderRadius: 999, fontSize: '.7rem', fontWeight: 600,
                    background: u.hasActiveSession ? 'rgba(16,185,129,0.15)' : 'rgba(27,38,59,0.08)',
                    color: u.hasActiveSession ? '#10b981' : '#555555' }}>
                    {u.hasActiveSession ? 'Online' : 'Offline'}
                  </span>
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{ padding: '3px 10px', borderRadius: 999, fontSize: '.75rem', fontWeight: 600,
                    background: u.isActive ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)',
                    color: u.isActive ? '#10b981' : '#f43f5e' }}>{u.isActive ? 'Active' : 'Inactive'}</span>
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button onClick={() => { setEditUser(u); setForm({ firstName: u.firstName, lastName: u.lastName, email: u.email, role: u.role, department: u.department || '', designation: u.designation || '' }); }} style={btnGhost}>Edit</button>
                    <button onClick={() => { setResetTarget(u); setNewPassword(DEFAULT_PASSWORD); }} style={btnGhost}>Reset Password</button>
                    {u.hasActiveSession && (
                      <button onClick={() => revokeSession(u._id)} style={btnGhost}>Revoke Session</button>
                    )}
                    {u.isActive && u._id !== myId && (
                      <button onClick={async () => { if (confirm('Deactivate?')) { await api.delete(`/users/${u._id}`); load(); } }} style={btnDanger}>Deactivate</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={showModal} title="Create User" onClose={() => setShowModal(false)} wide>
        <form onSubmit={saveCreate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {[['firstName', 'First Name'], ['lastName', 'Last Name'], ['email', 'Email'], ['password', 'Password']].map(([k, l]) => (
            <div key={k}>
              <label style={label}>{l}</label>
              <input required type={k === 'email' ? 'email' : k === 'password' ? 'password' : 'text'} minLength={k === 'password' ? 8 : undefined}
                value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} style={input} />
            </div>
          ))}
          <div>
            <label style={label}>Role</label>
            <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} style={select}>
              {Object.entries(ROLE_LABELS).map(([v, l]) => (
                <option key={v} value={v} style={{ background: '#ffffff' }}>{l}</option>
              ))}
            </select>
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10 }}>
            <button type="submit" disabled={saving} style={btnPrimary}>{saving ? 'Creating...' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      <Modal open={!!editUser} title="Edit User" onClose={() => setEditUser(null)} wide>
        <form onSubmit={saveEdit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {[['firstName', 'First Name'], ['lastName', 'Last Name'], ['email', 'Email']].map(([k, l]) => (
            <div key={k}>
              <label style={label}>{l}</label>
              <input required value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} style={input} />
            </div>
          ))}
          <div>
            <label style={label}>Role</label>
            <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} style={select}>
              {Object.entries(ROLE_LABELS).map(([v, l]) => (
                <option key={v} value={v} style={{ background: '#ffffff' }}>{l}</option>
              ))}
            </select>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <button type="submit" disabled={saving} style={btnPrimary}>Save</button>
          </div>
        </form>
      </Modal>

      <Modal open={!!resetTarget} title={`Reset Password — ${resetTarget?.email || ''}`} onClose={() => setResetTarget(null)}>
        <form onSubmit={resetPassword} style={{ display: 'grid', gap: 14 }}>
          <p style={{ color: '#333333', fontSize: '.85rem', margin: 0 }}>
            Sets a new password and logs the user out immediately.
          </p>
          <div>
            <label style={label}>New Password (min 8 chars)</label>
            <input required type="text" minLength={8} value={newPassword}
              onChange={e => setNewPassword(e.target.value)} style={input} />
          </div>
          <button type="submit" disabled={saving} style={btnPrimary}>{saving ? 'Resetting...' : 'Reset Password'}</button>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
