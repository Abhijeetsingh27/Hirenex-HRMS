import { Link } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import ThemeToggle from '../ThemeToggle';
import useAppTheme from '../../hooks/useAppTheme';

export default function PublicNavbar({ showLogin = true, variant = 'default' }) {
  const { isAuthenticated, user } = useAuthStore();
  const { isDark, colors } = useAppTheme();
  const isApplicant = isAuthenticated && user?.role === 'applicant';

  return (
    <header className="public-navbar" style={{
      position: 'sticky', top: 0, zIndex: 50,
      background: isDark ? 'rgba(20,27,38,0.95)' : 'rgba(255,255,255,0.95)',
      backdropFilter: 'blur(12px)',
      borderBottom: `1px solid ${isDark ? colors.border : '#e2e8f0'}`,
    }}>
      <div style={{
        maxWidth: 1200, margin: '0 auto', padding: '14px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap',
      }}>
        <Link to="/" style={{
          fontSize: '1.35rem', fontWeight: 900, textDecoration: 'none',
          background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>Hirenex</Link>

        <nav style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <Link to="/careers" className="public-nav-link">Careers</Link>
          <Link to="/application-status" className="public-nav-link">Track Application</Link>

          {variant === 'careers' || showLogin ? (
            <>
              {isApplicant ? (
                <Link to="/dashboard/applicant" style={{
                  background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff',
                  padding: '8px 18px', borderRadius: 10, textDecoration: 'none', fontSize: '.875rem', fontWeight: 700,
                }}>My Applications</Link>
              ) : (
                <>
                  <Link to="/signup" className="public-nav-link-muted">Sign Up</Link>
                  <Link to="/careers/login" style={{
                    background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff',
                    padding: '8px 18px', borderRadius: 10, textDecoration: 'none', fontSize: '.875rem', fontWeight: 700,
                  }}>Sign In</Link>
                </>
              )}
            </>
          ) : null}

          <Link to="/login" className="public-nav-link" style={{ fontSize: '.75rem' }}>Staff</Link>
          <ThemeToggle variant="public" />
        </nav>
      </div>
    </header>
  );
}
