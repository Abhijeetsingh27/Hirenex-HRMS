import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import PublicNavbar from '../components/layout/PublicNavbar';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function CareersPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/public/jobs`)
      .then(r => setJobs(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <PublicNavbar variant="careers" />
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '40px 24px' }}>
        <h1 style={{ fontSize: '2.2rem', fontWeight: 900, color: '#0f172a', marginBottom: 8 }}>Careers at Hirenex</h1>
        <p style={{ color: '#64748b', marginBottom: 12 }}>Apply with your resume PDF. Sign up or sign in to link applications to your account.</p>
        <p style={{ marginBottom: 32, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <Link to="/signup" style={{ color: '#7c3aed', fontWeight: 600 }}>Create account →</Link>
          <Link to="/careers/login" style={{ color: '#7c3aed', fontWeight: 600 }}>Sign in →</Link>
          <Link to="/application-status" style={{ color: '#64748b', fontWeight: 600 }}>Track by Application ID</Link>
        </p>

        {loading ? (
          <p style={{ color: '#94a3b8' }}>Loading jobs...</p>
        ) : jobs.length === 0 ? (
          <p style={{ color: '#94a3b8' }}>No open positions right now. Check back soon.</p>
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            {jobs.map(job => (
              <Link key={job._id} to={`/careers/${job.slug || job._id}`} style={{
                display: 'block', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16,
                padding: 24, textDecoration: 'none', transition: 'box-shadow .2s',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                  <div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', margin: '0 0 6px' }}>{job.title}</h2>
                    <p style={{ color: '#64748b', margin: 0, fontSize: '.9rem' }}>
                      {job.department} · {job.location} · {job.type}
                    </p>
                    {job.requirements?.length > 0 && (
                      <p style={{ color: '#94a3b8', fontSize: '.8rem', marginTop: 8 }}>
                        Skills: {job.requirements.slice(0, 5).join(', ')}
                      </p>
                    )}
                  </div>
                  <span style={{ color: '#7c3aed', fontWeight: 700, whiteSpace: 'nowrap' }}>Apply →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
