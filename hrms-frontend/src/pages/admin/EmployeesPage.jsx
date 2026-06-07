import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Modal from '../../components/ui/Modal';
import AlertBanner from '../../components/ui/AlertBanner';
import api from '../../utils/api';
import { initials, formatDate } from '../../utils/format';
import { input, select, label, btnPrimary, btnGhost, btnDanger, btnSm } from '../../utils/uiStyles';

const STATUS_STYLE = {
  Active:     { bg: 'rgba(16,185,129,0.15)', color: '#10b981' },
  'On Leave': { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b' },
  Inactive:   { bg: 'rgba(244,63,94,0.15)', color: '#f43f5e' },
};

import { DEPARTMENTS, getDesignations } from '../../utils/company';
const ROLES = [
  { value: 'employee', label: 'Employee' },
  { value: 'senior_manager', label: 'Senior Manager' },
  { value: 'hr_recruiter', label: 'HR Recruiter' },
];

const emptyForm = () => ({
  firstName: '', lastName: '', email: '', phone: '', password: '',
  department: 'Engineering', designation: getDesignations('Engineering')[0], role: 'employee',
  salary: '', joinDate: new Date().toISOString().split('T')[0], status: 'Active',
});

export default function EmployeesPage() {
  const [search, setSearch] = useState('');
  const [dept, setDept] = useState('All');
  const [employees, setEmployees] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  const fetchData = useCallback(() => {
    const params = {};
    if (search) params.search = search;
    if (dept !== 'All') params.dept = dept;
    setLoading(true);
    Promise.all([api.get('/employees', { params }), api.get('/employees/stats')])
      .then(([empRes, statsRes]) => { setEmployees(empRes.data.data); setStats(statsRes.data.data); })
      .catch(() => setMsg({ text: 'Failed to load employees', type: 'error' }))
      .finally(() => setLoading(false));
  }, [search, dept]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreate = () => { setForm(emptyForm()); setEditId(null); setModal('form'); };
  const openEdit = (emp) => {
    setEditId(emp._id);
    setForm({
      firstName: emp.firstName, lastName: emp.lastName, email: emp.email,
      phone: emp.phone || '', password: '', department: emp.department,
      designation: emp.designation, role: emp.role || 'employee',
      salary: emp.salary || '', joinDate: emp.joinDate ? new Date(emp.joinDate).toISOString().split('T')[0] : '',
      status: emp.status,
    });
    setModal('form');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, salary: Number(form.salary) || 0 };
      if (editId) {
        await api.put(`/employees/${editId}`, payload);
        setMsg({ text: 'Employee updated', type: 'success' });
      } else {
        if (!form.password || form.password.length < 8) {
          setMsg({ text: 'Password is required (min 8 characters)', type: 'error' });
          setSaving(false);
          return;
        }
        await api.post('/employees', payload);
        setMsg({ text: 'Employee created', type: 'success' });
      }
      setModal(null);
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Operation failed', type: 'error' });
    }
    setSaving(false);
  };

  const handleDeactivate = async (emp) => {
    if (!confirm(`Deactivate ${emp.firstName} ${emp.lastName}?`)) return;
    try {
      await api.delete(`/employees/${emp._id}`);
      setMsg({ text: 'Employee deactivated', type: 'success' });
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed', type: 'error' });
    }
  };

  const set = (k, v) => setForm(f => {
    const next = { ...f, [k]: v };
    if (k === 'department') {
      const des = getDesignations(v);
      next.designation = des[0] || '';
    }
    return next;
  });

  return (
    <DashboardLayout title="Employees" subtitle="HR workforce records — each employee gets a login account">
      <AlertBanner message={msg?.text} type={msg?.type} onClose={() => setMsg(null)} />

      <div style={{
        background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)',
        borderRadius: 12, padding: '12px 16px', marginBottom: 20, fontSize: '.85rem', color: '#222222',
      }}>
        <strong style={{ color: '#a78bfa' }}>Add Employee</strong> = HR record + login (for staff who work at the company).
        Use <strong>Users</strong> page only for platform admins/HR accounts without a full employee profile.
        Designations are fixed per department (company job titles).
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Total', value: stats?.total ?? '—', color: '#00d4ff' },
          { label: 'Active', value: stats?.active ?? '—', color: '#10b981' },
          { label: 'On Leave', value: stats?.onLeave ?? '—', color: '#f59e0b' },
          { label: 'New (Month)', value: stats?.newThisMonth ?? '—', color: '#a78bfa' },
        ].map(s => (
          <div key={s.label} style={{ background: '#f8f9fa', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, padding: 20 }}>
            <div style={{ fontSize: '.75rem', textTransform: 'uppercase', letterSpacing: '.06em', color: '#555555', marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: '2rem', fontWeight: 800, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} style={{ ...input, flex: 1, minWidth: 200 }} />
        <select value={dept} onChange={e => setDept(e.target.value)} style={select}>
          {['All', ...DEPARTMENTS].map(d => <option key={d} value={d} style={{ background: '#ffffff' }}>{d}</option>)}
        </select>
        <button onClick={openCreate} style={btnPrimary}>+ Add Employee</button>
      </div>

      <div style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8f9fa', borderBottom: '1px solid rgba(27,38,59,0.1)' }}>
              {['Employee', 'ID', 'Department', 'Role', 'Salary', 'Status', 'Actions'].map(h => (
                <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: '.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#444444' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {employees.map(emp => (
              <tr key={emp._id} style={{ borderBottom: '1px solid rgba(27,38,59,0.08)' }}>
                <td style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#7c3aed,#00d4ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.7rem', fontWeight: 700 }}>
                      {initials(emp.firstName, emp.lastName)}
                    </div>
                    <div>
                      <div style={{ color: '#111111', fontWeight: 500 }}>{emp.firstName} {emp.lastName}</div>
                      <div style={{ color: '#555555', fontSize: '.75rem' }}>{emp.email}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '14px 16px', color: '#333333', fontSize: '.85rem' }}>{emp.employeeId}</td>
                <td style={{ padding: '14px 16px', color: '#222222' }}>{emp.department}</td>
                <td style={{ padding: '14px 16px', color: '#222222' }}>{emp.designation}</td>
                <td style={{ padding: '14px 16px', color: '#10b981' }}>₹{(emp.salary || 0).toLocaleString('en-IN')}</td>
                <td style={{ padding: '14px 16px' }}>
                  <span style={{ padding: '4px 10px', borderRadius: 999, fontSize: '.75rem', fontWeight: 600, background: STATUS_STYLE[emp.status]?.bg, color: STATUS_STYLE[emp.status]?.color }}>{emp.status}</span>
                </td>
                <td style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => openEdit(emp)} style={btnSm}>Edit</button>
                    {emp.status !== 'Inactive' && <button onClick={() => handleDeactivate(emp)} style={btnDanger}>Deactivate</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && !employees.length && <div style={{ padding: 40, textAlign: 'center', color: '#666666' }}>No employees found</div>}
      </div>

      <Modal open={modal === 'form'} title={editId ? 'Edit Employee' : 'Add Employee'} onClose={() => setModal(null)} wide>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {[['firstName', 'First Name'], ['lastName', 'Last Name'], ['email', 'Email'], ['phone', 'Phone']].map(([k, l]) => (
            <div key={k}>
              <label style={label}>{l}</label>
              <input required={k !== 'phone'} type={k === 'email' ? 'email' : 'text'} value={form[k]} onChange={e => set(k, e.target.value)} style={input} disabled={editId && k === 'email'} />
            </div>
          ))}
          {!editId && (
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={label}>Initial Password</label>
              <input required type="password" minLength={8} value={form.password} onChange={e => set('password', e.target.value)} style={input} placeholder="Min 8 characters" />
            </div>
          )}
          <div>
            <label style={label}>Department</label>
            <select value={form.department} onChange={e => set('department', e.target.value)} style={select}>
              {DEPARTMENTS.map(d => <option key={d} value={d} style={{ background: '#ffffff' }}>{d}</option>)}
            </select>
          </div>
          <div>
            <label style={label}>Designation (company job title)</label>
            <select required value={form.designation} onChange={e => set('designation', e.target.value)} style={select}>
              {getDesignations(form.department).map(d => <option key={d} value={d} style={{ background: '#ffffff' }}>{d}</option>)}
            </select>
          </div>
          <div>
            <label style={label}>Role</label>
            <select value={form.role} onChange={e => set('role', e.target.value)} style={select}>
              {ROLES.map(r => <option key={r.value} value={r.value} style={{ background: '#ffffff' }}>{r.label}</option>)}
            </select>
          </div>
          <div>
            <label style={label}>Salary (₹/month)</label>
            <input type="number" value={form.salary} onChange={e => set('salary', e.target.value)} style={input} />
          </div>
          {editId && (
            <div>
              <label style={label}>Status</label>
              <select value={form.status} onChange={e => set('status', e.target.value)} style={select}>
                {['Active', 'On Leave', 'Inactive'].map(s => <option key={s} value={s} style={{ background: '#ffffff' }}>{s}</option>)}
              </select>
            </div>
          )}
          <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10, marginTop: 4 }}>
            <button type="submit" disabled={saving} style={{ ...btnPrimary, opacity: saving ? 0.7 : 1 }}>{saving ? 'Saving...' : editId ? 'Update' : 'Create'}</button>
            <button type="button" onClick={() => setModal(null)} style={btnGhost}>Cancel</button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
