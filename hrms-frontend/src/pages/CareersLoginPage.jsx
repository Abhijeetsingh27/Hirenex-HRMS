import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import PublicNavbar from '../components/layout/PublicNavbar';

export default function CareersLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading, error, clearError } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });
  const successMsg = location.state?.message;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(form.email, form.password);
    if (result.success) {
      if (result.user?.role === 'applicant') {
        navigate(location.state?.from || '/dashboard/applicant');
      } else {
        navigate('/login', { state: { message: 'Use Staff Sign In for company accounts.' } });
      }
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <PublicNavbar variant="careers" />
      <div style={{ maxWidth: 440, margin: '48px auto', padding: '0 24px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#0f172a', marginBottom: 8 }}>Applicant Sign In</h1>
        <p style={{ color: '#64748b', marginBottom: 28 }}>Sign in to apply for jobs and track your applications.</p>

        {successMsg && (
          <div style={{ background: '#ecfdf5', border: '1px solid #bbf7d0', borderRadius: 12, padding: 14, color: '#059669', marginBottom: 20, fontWeight: 600 }}>
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 28 }}>
          {error && <p style={{ color: '#ef4444', marginBottom: 16 }}>{error}</p>}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: '.8rem', fontWeight: 600, color: '#475569', marginBottom: 6 }}>Email</label>
            <input required type="email" value={form.email} onChange={e => { clearError(); setForm(f => ({ ...f, email: e.target.value })); }}
              style={{ width: '100%', padding: '12px 14px', borderRadius: 10, border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: '.8rem', fontWeight: 600, color: '#475569', marginBottom: 6 }}>Password</label>
            <input required type="password" minLength={8} value={form.password} onChange={e => { clearError(); setForm(f => ({ ...f, password: e.target.value })); }}
              style={{ width: '100%', padding: '12px 14px', borderRadius: 10, border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
          </div>
          <button type="submit" disabled={isLoading} style={{
            width: '100%', background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff', border: 'none',
            borderRadius: 12, padding: 14, fontWeight: 700, cursor: 'pointer', opacity: isLoading ? 0.7 : 1,
          }}>
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, color: '#64748b' }}>
          New here? <Link to="/signup" style={{ color: '#7c3aed', fontWeight: 600 }}>Create account</Link>
        </p>
        <p style={{ textAlign: 'center', marginTop: 12, fontSize: '.85rem' }}>
          <Link to="/careers" style={{ color: '#64748b' }}>← Browse jobs</Link>
          {' · '}
          <Link to="/login" style={{ color: '#64748b' }}>Staff sign in</Link>
        </p>
      </div>
    </div>
  );
}
