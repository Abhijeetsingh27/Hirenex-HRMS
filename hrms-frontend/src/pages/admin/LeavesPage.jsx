import { useState, useEffect, useCallback } from 'react';

import DashboardLayout from '../../components/layout/DashboardLayout';

import AlertBanner from '../../components/ui/AlertBanner';

import useAuthStore from '../../store/authStore';

import api from '../../utils/api';

import { initials, formatDate } from '../../utils/format';

import { select, btnSuccess, btnDanger } from '../../utils/uiStyles';

import { userHasRole } from '../../utils/permissions';



const STATUS_STYLE = {

  Pending: { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b' },

  'Manager Approved': { bg: 'rgba(0,212,255,0.12)', color: '#00d4ff' },

  Approved: { bg: 'rgba(16,185,129,0.15)', color: '#10b981' },

  Rejected: { bg: 'rgba(244,63,94,0.15)', color: '#f43f5e' },

};



export default function LeavesPage() {

  const { user } = useAuthStore();

  const isHr = userHasRole(user, 'hr_recruiter', 'management_admin');

  const [leaves, setLeaves] = useState([]);

  const [loading, setLoading] = useState(true);

  const [filter, setFilter] = useState('All');

  const [msg, setMsg] = useState(null);



  const fetchData = useCallback(() => {

    setLoading(true);

    const params = filter !== 'All' ? { status: filter } : {};

    api.get('/leaves', { params })

      .then(r => setLeaves(r.data.data))

      .catch(() => setMsg({ text: 'Failed to load leaves', type: 'error' }))

      .finally(() => setLoading(false));

  }, [filter]);



  useEffect(() => { fetchData(); }, [fetchData]);



  const hrApprove = async (id) => {

    try {

      const { data } = await api.put(`/leaves/${id}/hr-approve`);

      setMsg({ text: data.message, type: 'success' });

      fetchData();

    } catch (err) {

      setMsg({ text: err.response?.data?.message || 'Failed', type: 'error' });

    }

  };



  const reject = async (id) => {

    if (!confirm('Reject this leave?')) return;

    try {

      await api.put(`/leaves/${id}/reject`);

      setMsg({ text: 'Leave rejected', type: 'success' });

      fetchData();

    } catch (err) {

      setMsg({ text: err.response?.data?.message || 'Failed', type: 'error' });

    }

  };



  const pendingHr = leaves.filter(l => l.status === 'Manager Approved').length;

  const pendingMgr = leaves.filter(l => l.status === 'Pending').length;



  return (

    <DashboardLayout title="Leave Management (HR)" subtitle="Step 2 — Finalize manager-approved leave requests">

      <AlertBanner message={msg?.text} type={msg?.type} onClose={() => setMsg(null)} />



      <div style={{

        background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)',

        borderRadius: 12, padding: '14px 18px', marginBottom: 20, fontSize: '.85rem', color: '#222222',

      }}>

        Employees apply via <strong>My Leave</strong> only. Managers approve first. HR finalizes here with <strong>HR Approve</strong>.

        {!isHr && ' Log in as hr@hirenex.com for HR actions.'}

      </div>



      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }}>

        {[

          { l: 'Total', v: leaves.length, c: '#00d4ff' },

          { l: 'Awaiting Manager', v: pendingMgr, c: '#f59e0b' },

          { l: 'Awaiting HR', v: pendingHr, c: '#00d4ff' },

          { l: 'Approved', v: leaves.filter(l => l.status === 'Approved').length, c: '#10b981' },

        ].map(s => (

          <div key={s.l} style={{ background: '#f8f9fa', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, padding: 20 }}>

            <div style={{ fontSize: '.75rem', color: '#555555', marginBottom: 6 }}>{s.l}</div>

            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: '2rem', fontWeight: 800, color: s.c }}>{s.v}</div>

          </div>

        ))}

      </div>



      <select value={filter} onChange={e => setFilter(e.target.value)} style={{ ...select, width: 'auto', marginBottom: 16 }}>

        {['All', 'Pending', 'Manager Approved', 'Approved', 'Rejected'].map(f => <option key={f} value={f} style={{ background: '#ffffff' }}>{f}</option>)}

      </select>



      {loading && <div style={{ color: '#555555', marginBottom: 12 }}>Loading...</div>}



      <div style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, overflow: 'hidden' }}>

        <table style={{ width: '100%', borderCollapse: 'collapse' }}>

          <thead>

            <tr style={{ background: '#f8f9fa', borderBottom: '1px solid rgba(27,38,59,0.1)' }}>

              {['Employee', 'Type', 'Dates', 'Days', 'Reason', 'Status', 'Actions'].map(h => (

                <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: '.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#444444' }}>{h}</th>

              ))}

            </tr>

          </thead>

          <tbody>

            {leaves.map(l => {

              const emp = l.employeeId;

              return (

                <tr key={l._id} style={{ borderBottom: '1px solid rgba(27,38,59,0.08)' }}>

                  <td style={{ padding: '14px 16px' }}>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>

                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#f59e0b,#f43f5e)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.65rem', fontWeight: 700 }}>

                        {initials(emp?.firstName, emp?.lastName)}

                      </div>

                      <span style={{ color: '#111111' }}>{emp?.firstName} {emp?.lastName}</span>

                    </div>

                  </td>

                  <td style={{ padding: '14px 16px', color: '#222222' }}>{l.type}</td>

                  <td style={{ padding: '14px 16px', color: '#222222', fontSize: '.85rem' }}>{formatDate(l.startDate)} – {formatDate(l.endDate)}</td>

                  <td style={{ padding: '14px 16px', fontWeight: 600 }}>{l.days}</td>

                  <td style={{ padding: '14px 16px', color: '#333333', fontSize: '.85rem', maxWidth: 160 }}>{l.reason}</td>

                  <td style={{ padding: '14px 16px' }}>

                    <span style={{ padding: '4px 10px', borderRadius: 999, fontSize: '.75rem', fontWeight: 600, background: STATUS_STYLE[l.status]?.bg, color: STATUS_STYLE[l.status]?.color }}>{l.status}</span>

                  </td>

                  <td style={{ padding: '14px 16px' }}>

                    {l.status === 'Manager Approved' && isHr && (

                      <div style={{ display: 'flex', gap: 6 }}>

                        <button onClick={() => hrApprove(l._id)} style={{ ...btnSuccess, padding: '6px 12px', fontSize: '.75rem' }}>HR Approve</button>

                        <button onClick={() => reject(l._id)} style={{ ...btnDanger, padding: '6px 12px' }}>Reject</button>

                      </div>

                    )}

                    {l.status === 'Pending' && (

                      <span style={{ fontSize: '.75rem', color: '#555555' }}>Waiting for manager</span>

                    )}

                  </td>

                </tr>

              );

            })}

          </tbody>

        </table>

        {!loading && leaves.length === 0 && (

          <div style={{ padding: 40, textAlign: 'center', color: '#666666' }}>No leave requests yet</div>

        )}

      </div>

    </DashboardLayout>

  );

}


