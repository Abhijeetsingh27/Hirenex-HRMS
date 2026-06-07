import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import PublicNavbar from '../components/layout/PublicNavbar';
import useAuthStore from '../store/authStore';
import api from '../utils/api';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function JobApplyPage() {
  const { slug } = useParams();
  const { user, isAuthenticated } = useAuthStore();
  const [job, setJob] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', resumeText: '' });
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);

  useEffect(() => {
    axios.get(`${API}/public/jobs/${slug}`)
      .then(r => setJob(r.data.data))
      .catch(() => setError('Job not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'applicant') {
      setForm(f => ({
        ...f,
        name: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
        email: user.email || '',
        phone: user.phone || '',
      }));
    }
  }, [isAuthenticated, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file && form.resumeText.trim().length < 20) {
      setError('Upload a PDF resume or paste resume text (min 20 characters)');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('email', form.email);
      if (form.phone) fd.append('phone', form.phone);
      if (form.resumeText) fd.append('resumeText', form.resumeText);
      if (file) fd.append('resume', file);
      const { data } = await api.post(`/public/jobs/${slug}/apply`, fd);
      setResult(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Application failed');
    }
    setSubmitting(false);
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>;

  if (result) {
    return (
      <div style={{ minHeight: '100vh', background: '#f0fdf4' }}>
        <PublicNavbar variant="careers" />
        <div style={{ maxWidth: 560, margin: '60px auto', padding: 24, background: '#fff', borderRadius: 20, border: '1px solid #bbf7d0', textAlign: 'center' }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#2D6A4F', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: '1.5rem', fontWeight: 700 }}>OK</div>
          <h1 style={{ color: '#0f172a', marginBottom: 8 }}>Application Submitted!</h1>
          <p style={{ color: '#64748b' }}>Thank you, {result.name}. We received your application for <strong>{result.jobTitle}</strong>.</p>
          <div style={{ background: '#f0fdf4', borderRadius: 12, padding: 20, margin: '24px 0' }}>
            <p style={{ margin: 0, fontSize: '.85rem', color: '#64748b' }}>Your Application ID</p>
            <p style={{ margin: '8px 0 0', fontSize: '1.5rem', fontWeight: 900, color: '#059669', letterSpacing: '.05em' }}>{result.applicationRef}</p>
            <p style={{ margin: '12px 0 0', fontSize: '.8rem', color: '#64748b' }}>HR will review your application. Use Track Application to check status later.</p>
          </div>
          <p style={{ fontSize: '.85rem', color: '#64748b' }}>Confirmation email sent if SMTP is configured.</p>
          <Link to="/application-status" style={{ display: 'inline-block', marginTop: 20, color: '#7c3aed', fontWeight: 700 }}>Check application status →</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <PublicNavbar />
      <div style={{ maxWidth: 640, margin: '0 auto', padding: '32px 24px 60px' }}>
        <Link to="/careers" style={{ color: '#7c3aed', fontSize: '.9rem' }}>← All jobs</Link>
        {error && !job && <p style={{ color: '#ef4444', marginTop: 20 }}>{error}</p>}
        {job && (
          <>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 900, color: '#0f172a', margin: '16px 0 6px' }}>{job.title}</h1>
            <p style={{ color: '#64748b', marginBottom: 24 }}>{job.department} · {job.location} · {job.type}</p>
            <p style={{ color: '#475569', lineHeight: 1.6, marginBottom: 32 }}>{job.description}</p>

            <form onSubmit={handleSubmit} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 28 }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 20 }}>Apply for this role</h2>
              {error && <p style={{ color: '#ef4444', marginBottom: 16, fontSize: '.9rem' }}>{error}</p>}
              {[
                ['name', 'Full Name', 'text'],
                ['email', 'Email', 'email'],
                ['phone', 'Phone (optional)', 'text'],
              ].map(([k, l, t]) => (
                <div key={k} style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: '.8rem', fontWeight: 600, color: '#475569', marginBottom: 6 }}>{l}</label>
                  <input required={k !== 'phone'} type={t} value={form[k]}
                    onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
                    style={{ width: '100%', padding: '12px 14px', borderRadius: 10, border: '1px solid #e2e8f0', fontSize: '.95rem', boxSizing: 'border-box' }} />
                </div>
              ))}

              <div style={{ border: '2px dashed #c4b5fd', borderRadius: 12, padding: 20, textAlign: 'center', marginBottom: 16 }}>
                <input ref={fileRef} type="file" accept="application/pdf" style={{ display: 'none' }}
                  onChange={e => setFile(e.target.files?.[0] || null)} />
                {file ? (
                  <div>
                    <p style={{ color: '#059669', fontWeight: 600 }}>{file.name}</p>
                    <button type="button" onClick={() => { setFile(null); fileRef.current.value = ''; }} style={{ marginTop: 8, background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}>Remove</button>
                  </div>
                ) : (
                  <button type="button" onClick={() => fileRef.current?.click()}
                    style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 20px', fontWeight: 700, cursor: 'pointer' }}>
                    Upload Resume PDF
                  </button>
                )}
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: '.8rem', fontWeight: 600, color: '#475569', marginBottom: 6 }}>Or paste resume text</label>
                <textarea value={form.resumeText} onChange={e => setForm(f => ({ ...f, resumeText: e.target.value }))} rows={5}
                  style={{ width: '100%', padding: 12, borderRadius: 10, border: '1px solid #e2e8f0', fontFamily: 'monospace', fontSize: '.8rem', boxSizing: 'border-box' }} />
              </div>

              <button type="submit" disabled={submitting}
                style={{ width: '100%', background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff', border: 'none', borderRadius: 12, padding: 14, fontWeight: 700, fontSize: '1rem', cursor: 'pointer', opacity: submitting ? 0.7 : 1 }}>
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
