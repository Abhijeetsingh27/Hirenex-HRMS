import { FiSun, FiMoon } from 'react-icons/fi';
import useAppTheme from '../hooks/useAppTheme';

export default function ThemeToggle({ variant = 'header' }) {
  const { isDark, toggleTheme } = useAppTheme();

  const isHeader = variant === 'header';
  const btnStyle = isHeader
    ? {
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '8px 14px', borderRadius: 10, cursor: 'pointer',
        background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.18)',
        color: '#fff', fontSize: '.8rem', fontWeight: 600,
      }
    : {
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '8px 14px', borderRadius: 10, cursor: 'pointer',
        background: isDark ? 'rgba(255,255,255,0.08)' : '#f1f5f9',
        border: `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : '#e2e8f0'}`,
        color: isDark ? '#E8EAED' : '#334155',
        fontSize: '.8rem', fontWeight: 600,
      };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      style={btnStyle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      {isDark ? <FiSun size={16} /> : <FiMoon size={16} />}
      <span>{isDark ? 'Light' : 'Dark'}</span>
    </button>
  );
}
