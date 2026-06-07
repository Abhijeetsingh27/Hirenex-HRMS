import { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import PublicNavbar from '../components/layout/PublicNavbar';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const STAGE_COLORS = {
  Applied: '#94a3b8', 'AI Screened': '#0ea5e9', Shortlisted: '#10b981',
  Interviewed: '#8b5cf6', 'Offer Sent': '#f59e0b', Hired: '#059669', Rejected: '#ef4444',
};

export default function ApplicationStatusPage() {
  const [email, setEmail] = useState('');
  const [ref, setRef] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const checkStatus = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const { data } = await axios.get(`${API}/public/applications/status`, { params: { email, ref } });
      setResult(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Application not found');
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <PublicNavbar />
      <div style={{ maxWidth: 560, margin: '0 auto', padding: '48px 24px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#0f172a', marginBottom: 8 }}>Application Status</h1>
        <p style={{ color: '#64748b', marginBottom: 28 }}>
          Enter the email and Application ID from when you applied. No login required.
        </p>

        <form onSubmit={checkStatus} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 28 }}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: '.8rem', fontWeight: 600, color: '#475569', marginBottom: 6 }}>Email used when applying</label>
            <input required type="email" value={email} onChange={e => setEmail(e.target.value)}
              style={{ width: '100%', padding: '12px 14px', borderRadius: 10, border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: '.8rem', fontWeight: 600, color: '#475569', marginBottom: 6 }}>Application ID (e.g. HNX-A1B2C3)</label>
            <input required value={ref} onChange={e => setRef(e.target.value.toUpperCase())} placeholder="HNX-XXXXXX"
              style={{ width: '100%', padding: '12px 14px', borderRadius: 10, border: '1px solid #e2e8f0', boxSizing: 'border-box', fontFamily: 'monospace' }} />
          </div>
          <button type="submit" disabled={loading}
            style={{ width: '100%', background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff', border: 'none', borderRadius: 12, padding: 14, fontWeight: 700, cursor: 'pointer' }}>
            {loading ? 'Checking...' : 'Check Status'}
          </button>
        </form>

        {error && <p style={{ color: '#ef4444', marginTop: 16, textAlign: 'center' }}>{error}</p>}

        {result && (
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 28, marginTop: 24 }}>
            <p style={{ color: '#64748b', fontSize: '.85rem', margin: 0 }}>Application ID</p>
            <p style={{ fontWeight: 900, fontSize: '1.2rem', color: '#0f172a', margin: '4px 0 16px' }}>{result.applicationRef}</p>
            <p style={{ margin: '0 0 4px', color: '#0f172a', fontWeight: 700, fontSize: '1.1rem' }}>{result.jobTitle}</p>
            <p style={{ margin: '0 0 20px', color: '#64748b', fontSize: '.9rem' }}>{result.department} · {result.name}</p>
            <div style={{ display: 'inline-block', padding: '8px 16px', borderRadius: 999, fontWeight: 700, fontSize: '.9rem',
              background: `${STAGE_COLORS[result.stage] || '#94a3b8'}22`, color: STAGE_COLORS[result.stage] || '#64748b' }}>
              {result.stage}
            </div>

            {result.message && (
              <p style={{ marginTop: 20, padding: 14, background: '#f8fafc', borderRadius: 10, color: '#64748b', fontSize: '.9rem', lineHeight: 1.5 }}>
                {result.message}
              </p>
            )}

            {result.resultsReleased && result.aiScore && (
              <div style={{ marginTop: 20, padding: 16, background: '#f0fdf4', borderRadius: 12, border: '1px solid #bbf7d0' }}>
                <p style={{ margin: '0 0 8px', fontWeight: 700, color: '#059669' }}>AI Screening Results (released by HR)</p>
                {result.screeningRank && (
                  <p style={{ margin: '0 0 6px', color: '#64748b', fontSize: '.9rem' }}>Rank for this role: <strong>#{result.screeningRank}</strong></p>
                )}
                <p style={{ margin: '0 0 6px', color: '#64748b', fontSize: '.9rem' }}>Overall score: <strong>{result.aiScore}/100</strong></p>
                {result.matchScore > 0 && <p style={{ margin: '0 0 6px', color: '#64748b', fontSize: '.85rem' }}>Job match: {result.matchScore}% · ATS: {result.atsScore}%</p>}
                {result.aiSummary && <p style={{ margin: '12px 0 0', color: '#475569', fontSize: '.85rem', lineHeight: 1.5 }}>{result.aiSummary}</p>}
                {result.skillsFound?.length > 0 && (
                  <p style={{ marginTop: 10, fontSize: '.8rem', color: '#64748b' }}>Skills matched: {result.skillsFound.slice(0, 8).join(', ')}</p>
                )}
              </div>
            )}

            <p style={{ marginTop: 16, fontSize: '.8rem', color: '#94a3b8' }}>
              Applied: {new Date(result.appliedAt).toLocaleDateString()} · Updated: {new Date(result.lastUpdated).toLocaleDateString()}
            </p>
          </div>
        )}

        <p style={{ textAlign: 'center', marginTop: 32 }}>
          <Link to="/careers" style={{ color: '#7c3aed', fontWeight: 600 }}>Browse open positions →</Link>
        </p>
      </div>
    </div>
  );
}
