import { useState } from 'react';
import Sidebar from './Sidebar';
import AppIcon from '../icons/AppIcon';
import ThemeToggle from '../ThemeToggle';
import useAppTheme from '../../hooks/useAppTheme';
import { fonts } from '../../theme/colors';

const DashboardLayout = ({ children, title, subtitle }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { colors } = useAppTheme();

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: colors.surface, fontFamily: fonts.body }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }} className="dashboard-main">
        <header style={{
          position: 'sticky', top: 0, zIndex: 30,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 28px', borderBottom: `1px solid rgba(27,38,59,0.1)`,
          background: colors.navy,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="sidebar-toggle"
              style={{
                display: 'none', background: 'rgba(255,255,255,0.1)', border: `1px solid rgba(255,255,255,0.15)`,
                borderRadius: 10, padding: '8px 12px', color: colors.white, cursor: 'pointer',
              }}
              aria-label="Open menu"
            >
              <AppIcon name="menu" size={20} color={colors.white} />
            </button>
            <div>
              <h1 style={{ fontSize: '1.35rem', fontWeight: 700, fontFamily: fonts.heading, color: colors.white, margin: 0 }}>{title}</h1>
              {subtitle && <p style={{ fontSize: '.85rem', margin: '4px 0 0', color: 'rgba(255,255,255,0.75)' }}>{subtitle}</p>}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ThemeToggle variant="header" />
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: colors.success }} />
            <span style={{ fontSize: '.85rem', color: 'rgba(255,255,255,0.75)' }}>Live</span>
          </div>
        </header>

        <main className="dashboard-content" style={{ padding: 28, flex: 1, background: colors.card, color: colors.text }}>
          {children}
        </main>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .sidebar-toggle { display: block !important; }
          .dashboard-main { margin-left: 0 !important; }
        }
        @media (min-width: 769px) {
          .dashboard-main { margin-left: 0; }
        }
      `}</style>
    </div>
  );
};

export default DashboardLayout;
