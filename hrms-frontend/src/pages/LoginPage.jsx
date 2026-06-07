import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import useAuthStore from '../store/authStore';
import PublicNavbar from '../components/layout/PublicNavbar';
import AppIcon from '../components/icons/AppIcon';
import { getDefaultDashboardRoute } from '../utils/permissions';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading, error, clearError } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const successMsg = location.state?.message;

  const handleChange = e => { clearError(); setForm(p => ({ ...p, [e.target.name]: e.target.value })); };

  const handleSubmit = async e => {
    e.preventDefault();
    const result = await login(form.email, form.password);
    if (result.success) {
      if (result.user?.role === 'applicant') {
        navigate('/dashboard/applicant');
      } else {
        navigate(getDefaultDashboardRoute(result.user) || '/dashboard/admin');
      }
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <PublicNavbar showLogin={false} />
      <div className="flex flex-1">
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-16 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #1B263B 0%, #415A77 100%)' }}>
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        <div className="relative z-10">
          <Link to="/" className="text-3xl font-black text-white">Hirenex</Link>
          <p className="text-violet-200 text-lg mt-2">AI-Powered HR Platform</p>
        </div>
        <div className="relative z-10">
          <blockquote className="text-white text-3xl font-bold leading-tight mb-6">
            Intelligent workforce management for modern enterprises.
          </blockquote>
          <p className="text-lg leading-relaxed max-w-md" style={{ color: 'rgba(224,225,221,0.75)' }}>
            Manage employees, recruitment, payroll, performance, and attendance — all in one platform.
          </p>
        </div>
        <div className="relative z-10 text-sm" style={{ color: 'rgba(224,225,221,0.55)' }}>© {new Date().getFullYear()} Hirenex</div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 sm:px-12 lg:px-20 py-16 bg-white">
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
          className="w-full max-w-lg">
          <div className="lg:hidden text-center mb-10">
            <Link to="/" className="text-3xl font-black" style={{ color: '#1B263B', fontFamily: "'Playfair Display', serif" }}>Hirenex</Link>
          </div>

          <h1 className="text-4xl font-black text-slate-900 mb-2">Welcome back</h1>
          <p className="text-slate-500 text-lg mb-10">Sign in to your Hirenex workspace (staff only)</p>

          {successMsg && (
            <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl px-5 py-4 text-emerald-700 text-base font-semibold text-center mb-6">
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-base font-bold text-slate-700 mb-2">Email address</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required
                placeholder="you@company.com"
                className="w-full border-2 border-slate-200 focus:border-[#415A77] text-slate-900 placeholder-slate-400 rounded-2xl px-5 py-4 text-lg focus:outline-none transition-all bg-white" />
            </div>

            <div>
              <label className="block text-base font-bold text-slate-700 mb-2">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} required
                  placeholder="Enter your password"
                  className="w-full border-2 border-slate-200 focus:border-[#415A77] text-slate-900 placeholder-slate-400 rounded-2xl px-5 py-4 text-lg focus:outline-none transition-all bg-white pr-16" />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  aria-label={showPass ? 'Hide password' : 'Show password'}>
                  <AppIcon name={showPass ? 'eyeOff' : 'eye'} size={22} />
                </button>
              </div>
            </div>

            {error && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border-2 border-red-200 rounded-2xl px-5 py-4 text-red-600 text-base font-semibold text-center">
                {error}
              </motion.div>
            )}

            <button type="submit" disabled={isLoading}
              className="w-full disabled:opacity-60 text-white text-xl font-bold py-5 rounded-2xl transition-all shadow-lg active:scale-[0.98]"
              style={{ background: 'linear-gradient(135deg, #415A77, #1B263B)' }}>
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-slate-400 text-sm mt-8">
            Job seeker? <Link to="/signup" className="text-violet-600 font-semibold no-underline">Sign up on Careers</Link>
            {' '}or <Link to="/careers/login" className="text-violet-600 font-semibold no-underline">applicant sign in</Link>.
          </p>
          <p className="text-center text-slate-400 text-xs mt-3">
            Staff accounts are created by your administrator in Users management.
          </p>

          <p className="text-center mt-4">
            <Link to="/" className="text-violet-600 hover:text-violet-500 text-sm font-semibold no-underline">
              ← Back to Home
            </Link>
          </p>
        </motion.div>
      </div>
      </div>
    </div>
  );
}
