import DashboardLayout from '../../components/layout/DashboardLayout';
import AppIcon from '../../components/icons/AppIcon';
import { colors, fonts } from '../../theme/colors';

export default function AiInterviewPage() {
  return (
    <DashboardLayout
      title="AI Interview"
      subtitle="Gemini-powered technical interviews with automated scoring"
    >
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        minHeight: '60vh', textAlign: 'center', gap: 20,
      }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%',
          background: 'rgba(27,38,59,0.08)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <AppIcon name="interview" size={38} color={colors.navy} />
        </div>

        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          background: 'rgba(27,38,59,0.06)', borderRadius: 20,
          padding: '4px 14px', fontSize: '.75rem', fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: '.08em', color: colors.slate,
        }}>
          Coming Soon
        </div>

        <h2 style={{ fontFamily: fonts.heading, fontSize: '1.6rem', fontWeight: 700, color: colors.navy, margin: 0 }}>
          AI Interview is on the way
        </h2>

        <p style={{ color: colors.slate, fontSize: '.95rem', maxWidth: 420, lineHeight: 1.7, margin: 0 }}>
          We're building a Gemini-powered interview module that auto-generates questions,
          records candidate responses, and scores technical fit — all in one flow.
        </p>

        <div style={{ display: 'flex', gap: 16, marginTop: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {['AI Question Generation', 'Auto Scoring', 'Pipeline Integration'].map(f => (
            <div key={f} style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '8px 14px', borderRadius: 10,
              border: '1px solid rgba(27,38,59,0.12)',
              background: '#F8F9FB', fontSize: '.82rem', color: colors.slate,
            }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: colors.navy, opacity: .4 }} />
              {f}
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
