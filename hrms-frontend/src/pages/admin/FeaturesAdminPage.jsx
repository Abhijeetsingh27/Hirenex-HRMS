import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../utils/api';
import { ROLE_LABELS, SUPER_ADMIN_TEST_EMAIL } from '../../utils/permissions';

/** Four system roles only — Super Admin is not listed here */
const FOUR_ROLES = {
  management_admin: 'Users, Roles, Sessions, Settings, Reports',
  senior_manager: 'Team, Attendance, Performance, Leave approvals (step 1)',
  hr_recruiter: 'Recruitment, AI Screening, Applicants, Leave finalize (step 2)',
  employee: 'Own leave, payslips, attendance, performance',
};

export default function FeaturesAdminPage() {
  const [features, setFeatures] = useState([]);

  useEffect(() => {
    api.get('/roles/features')
      .then(r => setFeatures(r.data.data || []))
      .catch(() => setFeatures([]));
  }, []);

  return (
    <DashboardLayout title="Features" subtitle={`${features.length} modules — assign to roles on the Roles page`}>
      <div style={{
        background: '#F4F5F7', border: '1px solid rgba(27,38,59,0.12)',
        borderRadius: 12, padding: '14px 18px', marginBottom: 20, fontSize: '.85rem', color: '#415A77', lineHeight: 1.65,
      }}>
        This page is <strong>read-only</strong>. There are <strong>four system roles</strong> — edit their feature access on <strong>Roles → Edit</strong>.
      </div>

      <div style={{ marginBottom: 24 }}>
        <h3 style={{ fontFamily: "'Playfair Display', serif", color: '#1B263B', marginBottom: 12 }}>Four system roles</h3>
        <div style={{ display: 'grid', gap: 10 }}>
          {Object.entries(FOUR_ROLES).map(([key, desc]) => (
            <div key={key} style={{ background: '#fff', border: '1px solid rgba(27,38,59,0.1)', borderRadius: 10, padding: '12px 16px' }}>
              <strong style={{ color: '#1B263B' }}>{ROLE_LABELS[key]}</strong>
              <span style={{ color: '#415A77', marginLeft: 8 }}>— {desc}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{
        background: '#1B263B', borderRadius: 12, padding: '14px 18px', marginBottom: 24, color: '#E0E1DD', fontSize: '.85rem', lineHeight: 1.65,
      }}>
        <strong>Super Admin (testing only — not a role)</strong><br />
        The account <code>{SUPER_ADMIN_TEST_EMAIL}</code> is seeded with <em>all four roles above</em> so you can test the full application in one login.
        It does not appear in the Roles list.
      </div>

      <h3 style={{ fontFamily: "'Playfair Display', serif", color: '#1B263B', marginBottom: 12 }}>Feature modules</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {features.map((f, i) => (
          <div key={f.key} style={{ background: '#fff', border: '1px solid rgba(27,38,59,0.1)', borderRadius: 16, padding: 20, boxShadow: '0 2px 8px rgba(27,38,59,0.04)' }}>
            <div style={{ fontSize: '.7rem', color: '#778DA9', fontWeight: 700, marginBottom: 6 }}>#{i + 1} · {f.key}</div>
            <h3 style={{ color: '#1B263B', margin: '0 0 8px', fontSize: '1rem', fontFamily: "'Playfair Display', serif" }}>{f.name}</h3>
            <p style={{ color: '#415A77', fontSize: '.85rem', margin: 0, lineHeight: 1.5 }}>{f.description}</p>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
