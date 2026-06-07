import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Modal from '../../components/ui/Modal';
import AlertBanner from '../../components/ui/AlertBanner';
import useAuthStore from '../../store/authStore';
import api from '../../utils/api';
import { canAccess } from '../../utils/permissions';
import { input, select, label, btnPrimary, btnGhost, btnDanger } from '../../utils/uiStyles';

const TABS = ['Profile', 'Security', 'Users', 'Roles', 'Notifications'];

const ROLE_LABELS = {
  management_admin: 'Management Admin',
  senior_manager: 'Senior Manager',
  hr_recruiter: 'HR Recruiter',
  employee: 'Employee',
};

export default function SettingsPage() {
  const { user } = useAuthStore();
  const isAdmin = canAccess(user, 'users', 'read');
  const canManageRoles = canAccess(user, 'roles', 'read');
  const tabs = TABS.filter(t => {
    if (t === 'Users') return isAdmin;
    if (t === 'Roles') return canManageRoles;
    return true;
  });

  const [tab, setTab] = useState('Profile');
  const [msg, setMsg] = useState(null);
  const [profile, setProfile] = useState({ firstName: '', lastName: '', phone: '', department: '', designation: '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [users, setUsers] = useState([]);
  const [userMeta, setUserMeta] = useState(null);
  const [roles, setRoles] = useState([]);
  const [features, setFeatures] = useState([]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [roleForm, setRoleForm] = useState({ roleKey: '', name: '', description: '', permissions: [] });
  const [userForm, setUserForm] = useState({ firstName: '', lastName: '', email: '', password: '', role: 'hr_recruiter', department: '', designation: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
        department: user.department || '',
        designation: user.designation || '',
      });
    }
  }, [user]);

  const loadUsers = () => api.get('/users').then(r => {
    setUsers(r.data.data);
    setUserMeta(r.data.meta);
  }).catch(() => {});

  const loadRoles = () => Promise.all([
    api.get('/roles'),
    api.get('/roles/features'),
  ]).then(([rolesRes, featRes]) => {
    setRoles(rolesRes.data.data);
    setFeatures(featRes.data.data);
  }).catch(() => {});

  useEffect(() => {
    if (tab === 'Users' && isAdmin) loadUsers();
    if (tab === 'Roles' && canManageRoles) loadRoles();
  }, [tab, isAdmin, canManageRoles]);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', profile);
      setMsg({ text: 'Profile updated', type: 'success' });
      useAuthStore.setState({ user: { ...user, ...data.data } });
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Update failed', type: 'error' });
    }
    setSaving(false);
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      setMsg({ text: 'New passwords do not match', type: 'error' });
      return;
    }
    setSaving(true);
    try {
      await api.put('/auth/change-password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setMsg({ text: 'Password updated successfully', type: 'success' });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Password change failed', type: 'error' });
    }
    setSaving(false);
  };

  const createUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/auth/register', userForm);
      setMsg({ text: 'User account created', type: 'success' });
      setShowUserModal(false);
      setUserForm({ firstName: '', lastName: '', email: '', password: '', role: 'hr_recruiter', department: '', designation: '' });
      const { data } = await api.get('/users');
      setUsers(data.data);
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed to create user', type: 'error' });
    }
    setSaving(false);
  };

  const deactivateUser = async (id) => {
    if (!confirm('Deactivate this user account?')) return;
    try {
      await api.delete(`/users/${id}`);
      setMsg({ text: 'User deactivated', type: 'success' });
      loadUsers();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed', type: 'error' });
    }
  };

  const revokeSession = async (id) => {
    try {
      await api.post(`/users/${id}/revoke-session`);
      setMsg({ text: 'Session revoked', type: 'success' });
      loadUsers();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed', type: 'error' });
    }
  };

  const saveUserEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/users/${editUser._id}`, userForm);
      setMsg({ text: 'User updated', type: 'success' });
      setEditUser(null);
      loadUsers();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed', type: 'error' });
    }
    setSaving(false);
  };

  const toggleRolePerm = (featureKey, access) => {
    setRoleForm(f => {
      const perms = [...(f.permissions || [])];
      const idx = perms.findIndex(p => p.key === featureKey);
      if (idx >= 0) {
        if (perms[idx].access === access) perms.splice(idx, 1);
        else perms[idx] = { key: featureKey, access };
      } else perms.push({ key: featureKey, access });
      return { ...f, permissions: perms };
    });
  };

  const saveRole = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (roleForm._editing) {
        await api.put(`/roles/${roleForm.roleKey}`, roleForm);
      } else {
        await api.post('/roles', roleForm);
      }
      setMsg({ text: 'Role saved', type: 'success' });
      setShowRoleModal(false);
      setRoleForm({ roleKey: '', name: '', description: '', permissions: [] });
      loadRoles();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed', type: 'error' });
    }
    setSaving(false);
  };

  return (
    <DashboardLayout title="Settings" subtitle="Manage your account and workspace">
      <AlertBanner message={msg?.text} type={msg?.type} onClose={() => setMsg(null)} />

      <div style={{ display: 'flex', gap: 4, marginBottom: 28, background: '#f8f9fa', padding: 4, borderRadius: 12, width: 'fit-content', flexWrap: 'wrap' }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ padding: '8px 20px', borderRadius: 9, border: 'none', fontWeight: 600, fontSize: '.9rem', cursor: 'pointer',
              background: tab === t ? 'linear-gradient(135deg,#7c3aed,#00d4ff)' : 'transparent',
              color: tab === t ? '#fff' : '#333333' }}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'Profile' && (
        <form onSubmit={saveProfile} style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, padding: 32, maxWidth: 560 }}>
          <h3 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: '#111111', marginBottom: 24 }}>Profile Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[['firstName', 'First Name'], ['lastName', 'Last Name'], ['phone', 'Phone'], ['department', 'Department'], ['designation', 'Designation']].map(([k, l]) => (
              <div key={k} style={k === 'designation' ? { gridColumn: '1 / -1' } : {}}>
                <label style={label}>{l}</label>
                <input value={profile[k]} onChange={e => setProfile(p => ({ ...p, [k]: e.target.value }))} style={input} />
              </div>
            ))}
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={label}>Email</label>
              <input value={user?.email || ''} disabled style={{ ...input, opacity: 0.5 }} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={label}>Role</label>
              <input value={ROLE_LABELS[user?.role] || user?.role} disabled style={{ ...input, opacity: 0.5 }} />
            </div>
          </div>
          <button type="submit" disabled={saving} style={{ ...btnPrimary, marginTop: 20, opacity: saving ? 0.7 : 1 }}>Save Profile</button>
        </form>
      )}

      {tab === 'Security' && (
        <form onSubmit={changePassword} style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, padding: 32, maxWidth: 560 }}>
          <h3 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: '#111111', marginBottom: 24 }}>Change Password</h3>
          {[['currentPassword', 'Current Password'], ['newPassword', 'New Password'], ['confirmPassword', 'Confirm New Password']].map(([k, l]) => (
            <div key={k} style={{ marginBottom: 16 }}>
              <label style={label}>{l}</label>
              <input type="password" required minLength={k !== 'currentPassword' ? 8 : 1} value={passwords[k]}
                onChange={e => setPasswords(p => ({ ...p, [k]: e.target.value }))} style={input} />
            </div>
          ))}
          <button type="submit" disabled={saving} style={{ ...btnPrimary, opacity: saving ? 0.7 : 1 }}>Update Password</button>
        </form>
      )}

      {tab === 'Users' && isAdmin && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <p style={{ color: '#333333', fontSize: '.9rem', margin: 0 }}>
              {userMeta ? `${userMeta.total} users · ${userMeta.activeSessions} active sessions (refreshToken in DB)` : 'Manage user accounts'}
            </p>
            <button onClick={() => setShowUserModal(true)} style={btnPrimary}>+ Create User</button>
          </div>
          <div style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, overflow: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 700 }}>
              <thead>
                <tr style={{ background: '#f8f9fa', borderBottom: '1px solid rgba(27,38,59,0.1)' }}>
                  {['Name', 'Email', 'Role', 'Account', 'Session', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#444444' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} style={{ borderBottom: '1px solid rgba(27,38,59,0.08)' }}>
                    <td style={{ padding: '12px 16px', color: '#111111' }}>{u.firstName} {u.lastName}</td>
                    <td style={{ padding: '12px 16px', color: '#333333', fontSize: '.85rem' }}>{u.email}</td>
                    <td style={{ padding: '12px 16px', color: '#222222', fontSize: '.85rem' }}>{ROLE_LABELS[u.role] || u.role}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ padding: '3px 10px', borderRadius: 999, fontSize: '.75rem', fontWeight: 600,
                        background: u.isActive ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)',
                        color: u.isActive ? '#10b981' : '#f43f5e' }}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ padding: '3px 10px', borderRadius: 999, fontSize: '.75rem', fontWeight: 600,
                        background: u.hasActiveSession ? 'rgba(0,212,255,0.12)' : 'rgba(27,38,59,0.08)',
                        color: u.hasActiveSession ? '#00d4ff' : '#555555' }}>
                        {u.hasActiveSession ? 'Online' : 'Logged out'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button onClick={() => { setEditUser(u); setUserForm({ firstName: u.firstName, lastName: u.lastName, email: u.email, role: u.role, department: u.department || '', designation: u.designation || '', phone: u.phone || '' }); }} style={btnGhost}>Edit</button>
                        {u.hasActiveSession && <button onClick={() => revokeSession(u._id)} style={btnGhost}>Revoke</button>}
                        {u.isActive && u._id !== user?.id && u._id !== user?._id && (
                          <button onClick={() => deactivateUser(u._id)} style={btnDanger}>Deactivate</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'Roles' && canManageRoles && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
            <p style={{ color: '#333333', fontSize: '.9rem', margin: 0 }}>
              {features.length} system features · Feature access: read / write / admin
            </p>
            <button onClick={() => { setRoleForm({ roleKey: '', name: '', description: '', permissions: [] }); setShowRoleModal(true); }} style={btnPrimary}>+ Create Role</button>
          </div>
          <div style={{ display: 'grid', gap: 16 }}>
            {roles.map(role => (
              <div key={role.roleKey} style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div>
                    <h3 style={{ color: '#111111', margin: 0, fontWeight: 700 }}>{role.name}</h3>
                    <p style={{ color: '#555555', fontSize: '.8rem', margin: '4px 0 0' }}>{role.roleKey} {role.isSystem && '· System role'}</p>
                  </div>
                  <button onClick={() => { setRoleForm({ ...role, _editing: true }); setShowRoleModal(true); }} style={btnGhost}>Edit Permissions</button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(role.permissions || []).map(p => (
                    <span key={p.key} style={{ padding: '3px 10px', borderRadius: 999, fontSize: '.7rem', background: 'rgba(124,58,237,0.15)', color: '#a78bfa' }}>
                      {p.key}: {p.access}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'Notifications' && (
        <div style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, padding: 32, maxWidth: 640 }}>
          <h3 style={{ color: '#111111', marginBottom: 12 }}>Email Notifications</h3>
          <p style={{ color: '#333333', lineHeight: 1.6 }}>
            Candidates receive emails when stage changes to Shortlisted, Rejected, AI Screened, Offer Sent, or Hired.
            Configure SMTP in backend <code>.env</code> (SMTP_HOST, SMTP_USER, SMTP_PASS). Without SMTP, emails print to the backend console in dev mode.
          </p>
        </div>
      )}

      <Modal open={!!editUser} title="Edit User" onClose={() => setEditUser(null)} wide>
        <form onSubmit={saveUserEdit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {[['firstName', 'First Name'], ['lastName', 'Last Name'], ['email', 'Email']].map(([k, l]) => (
            <div key={k}>
              <label style={label}>{l}</label>
              <input required value={userForm[k]} onChange={e => setUserForm(f => ({ ...f, [k]: e.target.value }))} style={input} />
            </div>
          ))}
          <div>
            <label style={label}>Role</label>
            <select value={userForm.role} onChange={e => setUserForm(f => ({ ...f, role: e.target.value }))} style={select}>
              {Object.entries(ROLE_LABELS).map(([v, l]) => <option key={v} value={v} style={{ background: '#ffffff' }}>{l}</option>)}
            </select>
          </div>
          <div>
            <label style={label}>Department</label>
            <input value={userForm.department} onChange={e => setUserForm(f => ({ ...f, department: e.target.value }))} style={input} />
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10 }}>
            <button type="submit" disabled={saving} style={btnPrimary}>{saving ? 'Saving...' : 'Save'}</button>
            <button type="button" onClick={() => setEditUser(null)} style={btnGhost}>Cancel</button>
          </div>
        </form>
      </Modal>

      <Modal open={showRoleModal} title={roleForm._editing ? `Edit Role — ${roleForm.name}` : 'Create Role'} onClose={() => setShowRoleModal(false)} wide>
        <form onSubmit={saveRole} style={{ display: 'grid', gap: 14 }}>
          {!roleForm._editing && (
            <>
              <div>
                <label style={label}>Role Key (unique, e.g. payroll_viewer)</label>
                <input required value={roleForm.roleKey} onChange={e => setRoleForm(f => ({ ...f, roleKey: e.target.value }))} style={input} />
              </div>
              <div>
                <label style={label}>Display Name</label>
                <input required value={roleForm.name} onChange={e => setRoleForm(f => ({ ...f, name: e.target.value }))} style={input} />
              </div>
            </>
          )}
          <div>
            <label style={label}>Feature Permissions (click to cycle: off → read → write → admin)</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, maxHeight: 320, overflow: 'auto' }}>
              {features.map(f => {
                const perm = roleForm.permissions?.find(p => p.key === f.key);
                const access = perm?.access;
                const colors = { read: '#00d4ff', write: '#f59e0b', admin: '#10b981' };
                return (
                  <button key={f.key} type="button" onClick={() => {
                    const next = !access ? 'read' : access === 'read' ? 'write' : access === 'write' ? 'admin' : null;
                    if (!next) setRoleForm(rf => ({ ...rf, permissions: rf.permissions.filter(p => p.key !== f.key) }));
                    else toggleRolePerm(f.key, next);
                  }} style={{
                    textAlign: 'left', padding: '10px 12px', borderRadius: 10, cursor: 'pointer',
                    background: access ? `${colors[access]}18` : 'rgba(27,38,59,0.06)',
                    border: `1px solid ${access ? colors[access] : 'rgba(27,38,59,0.1)'}`,
                    color: access ? colors[access] : '#333333', fontSize: '.8rem',
                  }}>
                    <div style={{ fontWeight: 600 }}>{f.name}</div>
                    <div style={{ fontSize: '.7rem', opacity: 0.8 }}>{access || 'no access'}</div>
                  </button>
                );
              })}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" disabled={saving} style={btnPrimary}>{saving ? 'Saving...' : 'Save Role'}</button>
            <button type="button" onClick={() => setShowRoleModal(false)} style={btnGhost}>Cancel</button>
          </div>
        </form>
      </Modal>

      <Modal open={showUserModal} title="Create User Account" onClose={() => setShowUserModal(false)} wide>
        <form onSubmit={createUser} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {[['firstName', 'First Name'], ['lastName', 'Last Name'], ['email', 'Email'], ['password', 'Password']].map(([k, l]) => (
            <div key={k}>
              <label style={label}>{l}</label>
              <input required type={k === 'email' ? 'email' : k === 'password' ? 'password' : 'text'} minLength={k === 'password' ? 8 : undefined}
                value={userForm[k]} onChange={e => setUserForm(f => ({ ...f, [k]: e.target.value }))} style={input} />
            </div>
          ))}
          <div>
            <label style={label}>Role</label>
            <select value={userForm.role} onChange={e => setUserForm(f => ({ ...f, role: e.target.value }))} style={select}>
              {Object.entries(ROLE_LABELS).map(([v, l]) => <option key={v} value={v} style={{ background: '#ffffff' }}>{l}</option>)}
            </select>
          </div>
          <div>
            <label style={label}>Department</label>
            <input value={userForm.department} onChange={e => setUserForm(f => ({ ...f, department: e.target.value }))} style={input} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={label}>Designation</label>
            <input value={userForm.designation} onChange={e => setUserForm(f => ({ ...f, designation: e.target.value }))} style={input} />
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10 }}>
            <button type="submit" disabled={saving} style={{ ...btnPrimary, opacity: saving ? 0.7 : 1 }}>{saving ? 'Creating...' : 'Create User'}</button>
            <button type="button" onClick={() => setShowUserModal(false)} style={btnGhost}>Cancel</button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
