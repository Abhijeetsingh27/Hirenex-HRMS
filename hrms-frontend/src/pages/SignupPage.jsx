import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import PublicNavbar from '../components/layout/PublicNavbar';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function SignupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', phone: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await axios.post(`${API}/auth/applicant-register`, form);
      navigate('/careers/login', { state: { message: 'Account created! Sign in to apply and track applications.' } });
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed');
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <PublicNavbar variant="careers" />
      <div style={{ maxWidth: 480, margin: '40px auto', padding: '0 24px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#0f172a', marginBottom: 8 }}>Create Applicant Account</h1>
        <p style={{ color: '#64748b', marginBottom: 28 }}>
          Sign up to apply for jobs, track applications, and receive status updates. For company employees, contact your HR admin.
        </p>
        <form onSubmit={handleSubmit} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 28 }}>
          {error && <p style={{ color: '#ef4444', marginBottom: 16 }}>{error}</p>}
          {[['firstName', 'First Name'], ['lastName', 'Last Name'], ['email', 'Email'], ['phone', 'Phone (optional)'], ['password', 'Password (min 8)']].map(([k, l]) => (
            <div key={k} style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: '.8rem', fontWeight: 600, color: '#475569', marginBottom: 6 }}>{l}</label>
              <input required={k !== 'phone'} type={k === 'email' ? 'email' : k === 'password' ? 'password' : 'text'}
                minLength={k === 'password' ? 8 : undefined}
                value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
                style={{ width: '100%', padding: '12px 14px', borderRadius: 10, border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
            </div>
          ))}
          <button type="submit" disabled={loading} style={{
            width: '100%', background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff', border: 'none',
            borderRadius: 12, padding: 14, fontWeight: 700, cursor: 'pointer', opacity: loading ? 0.7 : 1,
          }}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: 20, color: '#64748b' }}>
          Already have an account? <Link to="/careers/login" style={{ color: '#7c3aed', fontWeight: 600 }}>Sign In</Link>
        </p>
        <p style={{ textAlign: 'center', marginTop: 12 }}>
          <Link to="/careers" style={{ color: '#64748b', fontSize: '.9rem' }}>Browse open jobs →</Link>
        </p>
      </div>
    </div>
  );
}
