import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Modal from '../../components/ui/Modal';
import AlertBanner from '../../components/ui/AlertBanner';
import api from '../../utils/api';
import { label, btnPrimary, btnGhost } from '../../utils/uiStyles';

export default function RolesAdminPage() {
  const [roles, setRoles] = useState([]);
  const [features, setFeatures] = useState([]);
  const [msg, setMsg] = useState(null);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ roleKey: '', name: '', permissions: [] });
  const [saving, setSaving] = useState(false);

  const load = () => Promise.all([api.get('/roles'), api.get('/roles/features')])
    .then(([r, f]) => { setRoles(r.data.data || []); setFeatures(f.data.data || []); })
    .catch(err => setMsg({ text: err.response?.data?.message || 'Failed to load roles — sign out and back in if permissions changed', type: 'error' }));

  useEffect(() => { load(); }, []);

  const togglePerm = (key, access) => {
    setForm(f => {
      const perms = [...(f.permissions || [])];
      const idx = perms.findIndex(p => p.key === key);
      if (idx >= 0) {
        if (perms[idx].access === access) perms.splice(idx, 1);
        else perms[idx] = { key, access };
      } else perms.push({ key, access });
      return { ...f, permissions: perms };
    });
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        description: form.description || '',
        permissions: form.permissions || [],
      };
      if (form._edit) await api.put(`/roles/${form.roleKey}`, payload);
      else await api.post('/roles', { roleKey: form.roleKey, ...payload });
      setMsg({ text: 'Role saved', type: 'success' });
      setModal(null);
      load();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed', type: 'error' });
    }
    setSaving(false);
  };

  return (
    <DashboardLayout title="Roles" subtitle="Feature-based access — each role sees only assigned modules">
      <AlertBanner message={msg?.text} type={msg?.type} onClose={() => setMsg(null)} />
      <div style={{
        background: '#F4F5F7', border: '1px solid rgba(27,38,59,0.12)',
        borderRadius: 12, padding: '14px 18px', marginBottom: 20, fontSize: '.85rem', color: '#415A77', lineHeight: 1.65,
      }}>
        <strong style={{ color: '#1B263B' }}>Four roles only</strong> — Management Admin, Senior Manager, HR Recruiter, Employee.<br />
        Each user gets permissions from assigned role(s). Multiple roles are <em>merged</em> (highest access wins per feature).<br />
        <strong>Super Admin is not a role</strong> — <code>admin@hirenex.com</code> is a <em>test account</em> with all four roles for QA.<br />
        After editing roles, users must <strong>sign out and sign in</strong>.
      </div>
      <div style={{ marginBottom: 20 }}>
        <button onClick={() => { setForm({ roleKey: '', name: '', permissions: [] }); setModal('create'); }} style={btnPrimary}>+ Create Role</button>
      </div>
      <div style={{ display: 'grid', gap: 16 }}>
        {!roles.length && (
          <div style={{ color: '#444444', padding: 24, textAlign: 'center' }}>
            No roles loaded. Restart the backend to auto-seed 4 staff roles + applicant, or run <code>npm run seed:roles</code>.
          </div>
        )}
        {roles.filter(r => r.roleKey !== 'applicant').map(role => (
          <div key={role.roleKey} style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <div>
                <h3 style={{ color: '#111111', margin: 0 }}>{role.name}</h3>
                <p style={{ color: '#555555', fontSize: '.8rem', margin: '4px 0 0' }}>{role.roleKey} {role.isSystem && '· System'}</p>
              </div>
              <button onClick={() => { setForm({ ...role, _edit: true }); setModal('edit'); }} style={btnGhost}>Edit</button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {(role.permissions || []).map(p => (
                <span key={p.key} style={{ padding: '3px 10px', borderRadius: 999, fontSize: '.7rem', background: 'rgba(124,58,237,0.15)', color: '#a78bfa' }}>{p.key}: {p.access}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Modal open={!!modal} title={form._edit ? `Edit ${form.name}` : 'Create Role'} onClose={() => setModal(null)} wide>
        <form onSubmit={save}>
          {!form._edit ? (
            <>
              <div style={{ marginBottom: 14 }}>
                <label style={label}>Role Key</label>
                <input required value={form.roleKey} onChange={e => setForm(f => ({ ...f, roleKey: e.target.value }))}
                  style={{ width: '100%', padding: 10, borderRadius: 10, background: '#f4f5f7', border: '1px solid rgba(27,38,59,0.15)', color: '#111111' }} />
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={label}>Role Name</label>
                <input required value={form.name || ''} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  style={{ width: '100%', padding: 10, borderRadius: 10, background: '#f4f5f7', border: '1px solid rgba(27,38,59,0.15)', color: '#111111' }} />
              </div>
            </>
          ) : (
            <div style={{ marginBottom: 14 }}>
              <label style={label}>Role Name</label>
              <input required value={form.name || ''} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                style={{ width: '100%', padding: 10, borderRadius: 10, background: '#f4f5f7', border: '1px solid rgba(27,38,59,0.15)', color: '#111111' }} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, maxHeight: 360, overflow: 'auto', marginBottom: 16 }}>
            {features.map(f => {
              const perm = form.permissions?.find(p => p.key === f.key);
              return (
                <button key={f.key} type="button" onClick={() => {
                  const next = !perm ? 'read' : perm.access === 'read' ? 'write' : perm.access === 'write' ? 'admin' : null;
                  if (!next) setForm(rf => ({ ...rf, permissions: rf.permissions.filter(p => p.key !== f.key) }));
                  else togglePerm(f.key, next);
                }} style={{
                  textAlign: 'left', padding: 10, borderRadius: 10, cursor: 'pointer',
                  background: perm ? 'rgba(0,212,255,0.1)' : 'rgba(27,38,59,0.06)',
                  border: '1px solid rgba(27,38,59,0.12)', color: '#111111', fontSize: '.8rem',
                }}>
                  <div style={{ fontWeight: 600 }}>{f.name}</div>
                  <div style={{ opacity: 0.7 }}>{perm?.access || 'off'}</div>
                </button>
              );
            })}
          </div>
          <button type="submit" disabled={saving} style={btnPrimary}>{saving ? 'Saving...' : 'Save Role'}</button>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
