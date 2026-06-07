import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import useAuthStore from '../../store/authStore';
import api from '../../utils/api';

const STAGE_COLORS = {
  Applied: '#94a3b8', 'AI Screened': '#0ea5e9', Shortlisted: '#10b981',
  Rejected: '#ef4444', Hired: '#059669', Interviewed: '#8b5cf6', 'Offer Sent': '#f59e0b',
};

export default function ApplicantDashboard() {
  const { user } = useAuthStore();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/applicant/applications')
      .then(r => setApps(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title={`Hello, ${user?.firstName || 'Applicant'}`} subtitle="Your job applications linked to this account">
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <Link to="/careers" style={{
          padding: '10px 18px', borderRadius: 10, background: 'linear-gradient(135deg,#7c3aed,#00d4ff)',
          color: '#0a0a14', fontWeight: 700, textDecoration: 'none',
        }}>Browse Jobs & Apply</Link>
        <Link to="/application-status" style={{
          padding: '10px 18px', borderRadius: 10, background: '#f4f5f7',
          border: '1px solid rgba(27,38,59,0.15)', color: '#111111', fontWeight: 600, textDecoration: 'none',
        }}>Track by Application ID</Link>
      </div>

      <p style={{ color: '#444444', fontSize: '.85rem', marginBottom: 20 }}>
        Signed in as {user?.email}. HR sees your profile in Recruitment → Registered Applicants.
      </p>

      {loading ? (
        <p style={{ color: '#555555' }}>Loading applications...</p>
      ) : apps.length === 0 ? (
        <div style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, padding: 40, textAlign: 'center' }}>
          <p style={{ color: '#333333', marginBottom: 16 }}>No applications yet.</p>
          <Link to="/careers" style={{ color: '#1B263B', fontWeight: 600 }}>Apply for a job →</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 16 }}>
          {apps.map(app => (
            <div key={app._id} style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h3 style={{ color: '#111111', margin: '0 0 4px' }}>{app.jobId?.title || 'Job'}</h3>
                  <p style={{ color: '#444444', fontSize: '.85rem', margin: 0 }}>{app.jobId?.department}</p>
                  {app.applicationRef && <p style={{ color: '#415A77', fontSize: '.8rem', marginTop: 8 }}>Ref: {app.applicationRef}</p>}
                </div>
                <span style={{ padding: '6px 14px', borderRadius: 999, fontWeight: 700, fontSize: '.85rem',
                  background: `${STAGE_COLORS[app.stage] || '#94a3b8'}22`, color: STAGE_COLORS[app.stage] || '#94a3b8' }}>
                  {app.stage}
                </span>
              </div>
              {app.resultsReleased && app.aiScore > 0 && (
                <p style={{ marginTop: 12, color: '#333333', fontSize: '.85rem' }}>
                  AI score (released): <strong>{app.aiScore}/100</strong>
                  {app.screeningRank ? ` · Rank #${app.screeningRank}` : ''}
                </p>
              )}
              {!app.resultsReleased && app.aiScore > 0 && (
                <p style={{ marginTop: 12, color: '#555555', fontSize: '.8rem' }}>Screening complete — results pending HR release</p>
              )}
              <p style={{ marginTop: 8, fontSize: '.75rem', color: '#555555' }}>
                Applied {new Date(app.appliedAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
